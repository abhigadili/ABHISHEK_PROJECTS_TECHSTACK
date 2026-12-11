#!/usr/bin/env python3
# Copied READ-ONLY from the .NET backend (ECommerce_WebAPI_Dotnet/scripts/e2e-smoke.py) and used here as the API-parity end-to-end test:
# the same 131 checks must pass against this Express/Node backend:  python3 scripts/e2e-smoke.py --gateway http://localhost:23080
"""
End-to-end smoke test THROUGH THE API GATEWAY (python3 standard library only).
Covers: auth/roles, catalog, wishlist, cart (Redis), coupons, order saga (inventory -> payment -> shipping), compensation paths,
Kafka/RabbitMQ driven side effects, reviews, returns/refunds, cancellation, admin dashboard, authorization and revocation.

Usage:  python3 scripts/e2e-smoke.py [--gateway http://localhost:23080]
Exit code 0 = all checks passed.
"""
import json, sys, time, uuid, urllib.request, urllib.error

GW = "http://localhost:23080"
if "--gateway" in sys.argv: GW = sys.argv[sys.argv.index("--gateway") + 1]
passed = failed = 0
failures = []


import os, re as _re
OBSERVED = {}   # (METHOD, path-with-ids-replaced) -> {status: example body}; written to $E2E_RECORD when set (used by the UI project's endpoint generator)

def _record(method, path, status, body, req_body):
    if not os.environ.get("E2E_RECORD") or not path.startswith("/api"): return
    key = method + " " + _re.sub(r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}", "{id}", path.split("?")[0])
    ent = OBSERVED.setdefault(key, {"responses": {}, "request": None})
    if str(status) not in ent["responses"] and not isinstance(body, str): ent["responses"][str(status)] = body
    if ent["request"] is None and req_body is not None and status < 300: ent["request"] = req_body

def call(method, path, body=None, token=None, headers=None, raw=False):
    st, bd, hd = _call(method, path, body, token, headers, raw)
    _record(method, path, st, bd, body)
    return st, bd, hd

def _call(method, path, body=None, token=None, headers=None, raw=False):
    url = path if path.startswith("http") else GW + path
    data = None if body is None else json.dumps(body).encode()
    h = {"Content-Type": "application/json"} if body is not None else {}
    if token: h["Authorization"] = "Bearer " + token
    if headers: h.update(headers)
    if headers and headers.get("Content-Type"): h["Content-Type"] = headers["Content-Type"]
    req = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            txt = r.read().decode()
            return r.status, (txt if raw else (json.loads(txt) if txt else None)), dict(r.headers)
    except urllib.error.HTTPError as e:
        txt = e.read().decode()
        try: j = json.loads(txt)
        except Exception: j = txt
        return e.code, j, dict(e.headers)


def check(name, cond, detail=""):
    global passed, failed
    if cond: passed += 1; print(f"  PASS  {name}")
    else: failed += 1; failures.append(name); print(f"  FAIL  {name}  {detail}")


def wait_for(fn, timeout=40, interval=1.0):
    end = time.time() + timeout
    last = None
    while time.time() < end:
        last = fn()
        if last: return last
        time.sleep(interval)
    return last


def login(user, pwd):
    s, b, _ = call("POST", "/api/v1/auth/login", {"userNameOrEmail": user, "password": pwd})
    return (b["accessToken"], b) if s == 200 else (None, b)


def section(t): print(f"\n== {t}")


# ------------------------------------------------------------------ gateway / docs
section("Gateway & Swagger aggregation")
s, b, _ = call("GET", "/health", raw=True); check("gateway /health", s == 200)
for svc in ["identity", "customer", "catalog", "inventory", "cart", "order", "payment", "shipping", "notification", "review"]:
    s, b, _ = call("GET", f"/docs/{svc}/swagger.json"); check(f"swagger.json of {svc} via gateway", s == 200 and "paths" in (b or {}))
s, b, _ = call("GET", "/.well-known/openid-configuration"); check("OIDC discovery via gateway", s == 200 and "token_endpoint" in b)
s, b, _ = call("GET", "/.well-known/jwks"); s2, b2, _ = call("GET", (b or {}).get("jwks_uri", "/x").replace("http://localhost:23101", "") if isinstance(b, dict) else "/x")
s, d, _ = call("GET", "/.well-known/openid-configuration"); s2, jw, _ = call("GET", d["jwks_uri"].replace("http://localhost:23101", ""))
check("JWKS published (RS256 key)", s2 == 200 and jw["keys"][0]["kty"] == "RSA")
s, b, _ = call("GET", "/api/v1/internal/orders/verify-purchase"); check("internal endpoints are NOT exposed by the gateway", s == 404, str(s))

# ------------------------------------------------------------------ auth
section("Identity: registration, login, roles, OAuth2/OIDC")
suffix = uuid.uuid4().hex[:6]
cu, cpw = f"cust_{suffix}", "Cust@1234"
s, b, _ = call("POST", "/api/v1/auth/register", {"userName": cu, "email": f"{cu}@ecom.local", "password": cpw, "firstName": "Test", "lastName": "Customer"})
check("register customer -> 201", s == 201, str(b))
s, b, _ = call("POST", "/api/v1/auth/register", {"userName": cu, "email": f"x{cu}@ecom.local", "password": cpw, "firstName": "T", "lastName": "C"}); check("duplicate username rejected", s in (400, 422), str(s))
s, b, _ = call("POST", "/api/v1/auth/register", {"userName": "weak" + suffix, "email": f"w{suffix}@ecom.local", "password": "abc", "firstName": "T", "lastName": "C"}); check("weak password rejected", s == 400, str(s))
ctok, cb = login(cu, cpw); check("customer login", ctok is not None)
check("customer role = Customer", cb["user"]["roles"] == ["Customer"], str(cb.get("user")))
atok, ab = login("abhig", "Pass@123"); check("admin 'abhig' login with Pass@123", atok is not None, str(ab))
check("abhig has Admin role in token", ab and "Admin" in ab["user"]["roles"])
s, b, _ = call("POST", "/api/v1/auth/login", {"userNameOrEmail": "abhig", "password": "wrong"}); check("wrong password -> 401", s == 401, str(s))
mtok, _ = login("manager1", "Manager@123"); check("manager login", mtok is not None)
alice, _ = login("alice", "Alice@123"); bob, _ = login("bob", "Bob@12345"); check("seeded customers alice/bob login", alice and bob)
s, b, _ = call("GET", "/api/v1/auth/me", token=atok); check("GET /auth/me", s == 200 and b["userName"] == "abhig")
s, b, _ = call("POST", "/connect/token", None, headers={"Content-Type": "application/x-www-form-urlencoded"});
req = urllib.request.Request(GW + "/connect/token", data=b"grant_type=client_credentials&client_id=gateway&client_secret=dev-secret-gateway&scope=api", method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
try:
    with urllib.request.urlopen(req) as r: cc = json.loads(r.read())
except Exception as e: cc = {}
check("OAuth2 client_credentials grant works", "access_token" in cc)
rt = cb["refreshToken"]; s, b, _ = call("POST", "/api/v1/auth/refresh", {"refreshToken": rt}); check("refresh token grant", s == 200 and b["accessToken"])
s, b, _ = call("GET", "/api/v1/auth/me"); check("no token -> 401", s == 401, str(s))
s, b, _ = call("GET", "/api/v1/admin/users", token=ctok); check("customer cannot list users (403)", s == 403, str(s))
s, b, _ = call("GET", "/api/v1/admin/users?pageSize=3", token=atok); check("admin lists users", s == 200 and b["totalCount"] >= 5)

# ------------------------------------------------------------------ catalog
section("Catalog (Dapper reads, two-level cache, ETag, JSON patch)")
s, b, _ = call("GET", "/api/v1/products?pageSize=5&sort=price&desc=true"); check("list products", s == 200 and b["totalCount"] >= 30 and len(b["items"]) == 5, str(b)[:200])
check("sorted by price desc", b["items"][0]["price"] >= b["items"][1]["price"])
s, b, _ = call("GET", "/api/v1/products?q=Headphones"); pid_head = b["items"][0]["id"]; check("search by text", s == 200 and "Headphones" in b["items"][0]["name"])
s, b, h = call("GET", f"/api/v1/products/{pid_head}"); etag = h.get("ETag"); check("product detail + ETag", s == 200 and etag and b["tags"])
req = urllib.request.Request(f"{GW}/api/v1/products/{pid_head}", headers={"If-None-Match": etag})
try: urllib.request.urlopen(req); code = 200
except urllib.error.HTTPError as e: code = e.code
check("If-None-Match -> 304", code == 304, str(code))
s, cats, _ = call("GET", "/api/v1/categories"); s2, brands, _ = call("GET", "/api/v1/brands"); check("categories + brands", len(cats) >= 7 and len(brands) >= 8)
s, b, _ = call("POST", "/api/v1/products", {"sku": "X", "name": "x", "price": 1, "categoryId": cats[0]["id"], "brandId": brands[0]["id"]}, token=ctok); check("customer cannot create product (403)", s == 403, str(s))
sku = "E2E-" + suffix.upper()
s, b, _ = call("POST", "/api/v1/products", {"sku": sku, "name": f"E2E Gadget {suffix}", "description": "created by e2e", "price": 1000, "categoryId": cats[0]["id"], "brandId": brands[0]["id"], "initialStock": 5, "tags": ["e2e", "gadget"], "weightKg": 0.5}, token=mtok)
check("manager creates product", s == 201, str(b)); new_pid = b["id"] if s == 201 else None
s, b, _ = call("POST", "/api/v1/products", {"sku": sku, "name": "dup", "price": 5, "categoryId": cats[0]["id"], "brandId": brands[0]["id"]}, token=mtok); check("duplicate SKU -> 409", s == 409, str(s))
s, b, _ = call("POST", "/api/v1/products", {"sku": "BAD1", "name": "bad", "price": 0, "categoryId": cats[0]["id"], "brandId": brands[0]["id"]}, token=mtok); check("validation error -> 400", s == 400, str(s))
s, b, _ = call("PATCH", f"/api/v1/products/{new_pid}", [{"op": "replace", "path": "/price", "value": 1200}], token=mtok, headers={"Content-Type": "application/json-patch+json"}); check("JSON Patch updates price", s == 200 and b["price"] == 1200, str(b))
def inv_available(pid):
    s, b, _ = call("GET", f"/api/v1/inventory/availability?ids={pid}")
    return b[0]["available"] if s == 200 and b else None
av = wait_for(lambda: inv_available(new_pid), 30); check("Inventory stock record created from Kafka ProductCreated (5)", av == 5, str(av))
s, b, _ = call("GET", "/api/v1/coupons/available"); check("public coupons", s == 200 and any(c["code"] == "WELCOME10" for c in b))

# ------------------------------------------------------------------ customer profile / wishlist / address
section("Customer: profile (from Kafka), addresses, wishlist")
prof = wait_for(lambda: (lambda r: r[1] if r[0] == 200 else None)(call("GET", "/api/v1/customers/me", token=ctok)), 30)
check("profile auto-created from UserRegistered event", prof and prof["userName"] == cu, str(prof))
s, b, _ = call("POST", "/api/v1/customers/me/addresses", {"label": "Home", "fullName": "Test Customer", "line1": "12 MG Road", "city": "Bengaluru", "state": "KA", "postalCode": "560001", "phone": "9999999999"}, token=ctok); check("add address", s == 201, str(b))
s, b, _ = call("POST", "/api/v1/customers/me/wishlist", {"productId": pid_head}, token=ctok); check("add to wishlist", s == 201, str(b))
s, b, _ = call("POST", "/api/v1/customers/me/wishlist", {"productId": pid_head}, token=ctok); check("duplicate wishlist -> 409", s == 409, str(s))
s, b, _ = call("GET", "/api/v1/customers/me/wishlist", token=ctok); check("wishlist lists item", s == 200 and len(b) == 1)
s, b, _ = call("DELETE", f"/api/v1/customers/me/wishlist/{pid_head}", token=ctok); check("remove from wishlist", s == 204)
s, b, _ = call("GET", f"/api/v1/customers/{prof['id']}", token=bob); check("other customer cannot read my profile (403)", s == 403, str(s))
s, b, _ = call("GET", f"/api/v1/customers/{prof['id']}", token=atok); check("admin can read any profile", s == 200)

# ------------------------------------------------------------------ cart
section("Cart (Redis + MySQL snapshot) and coupons")
s, b, _ = call("GET", "/api/v1/cart"); check("cart requires auth (401)", s == 401)
pid_cheap = call("GET", "/api/v1/products?q=Phone%20Case")[1]["items"][0]["id"]
s, b, _ = call("POST", "/api/v1/cart/items", {"productId": pid_head, "quantity": 1}, token=ctok); check("add item to cart", s == 200 and b["itemCount"] == 1, str(b))
s, b, _ = call("POST", "/api/v1/cart/items", {"productId": pid_cheap, "quantity": 2}, token=ctok); check("add second item", s == 200 and b["itemCount"] == 3)
s, b, _ = call("PUT", f"/api/v1/cart/items/{pid_cheap}", {"quantity": 1}, token=ctok); check("update quantity", s == 200 and b["itemCount"] == 2)
subtotal = b["subtotal"]
s, b, _ = call("POST", "/api/v1/cart/coupon", {"code": "NOPE"}, token=ctok); check("invalid coupon rejected (422)", s == 422, str(s))
s, b, _ = call("POST", "/api/v1/cart/coupon", {"code": "WELCOME10"}, token=ctok); check("coupon WELCOME10 applied", s == 200 and b["discount"] > 0 and b["total"] == subtotal - b["discount"], str(b))
s, b, _ = call("POST", "/api/v1/cart/items", {"productId": str(uuid.uuid4()), "quantity": 1}, token=ctok); check("unknown product -> 404", s == 404, str(s))

# ------------------------------------------------------------------ order saga happy path
section("Order saga - happy path (RabbitMQ commands, Kafka events, outbox)")
addr = {"fullName": "Test Customer", "line1": "12 MG Road", "city": "Bengaluru", "state": "KA", "postalCode": "560001", "phone": "9999999999"}
stock_before = inv_available(pid_head)
idem = str(uuid.uuid4())
s, o1, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "shippingMethod": "express", "paymentMethod": "card", "paymentToken": "tok_ok"}, token=ctok, headers={"Idempotency-Key": idem})
check("place order -> 202", s == 202 and o1["status"] == "Pending", str(o1))
s, b, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "paymentMethod": "card", "paymentToken": "tok_ok"}, token=ctok, headers={"Idempotency-Key": idem}); check("same Idempotency-Key -> 409", s == 409, str(s))
oid = o1["orderId"]
def order_status(tok=ctok, oid_=None):
    s, b, _ = call("GET", f"/api/v1/orders/{oid_ or oid}", token=tok); return b if s == 200 else None
ob = wait_for(lambda: (lambda o: o if o and o["status"] != "Pending" else None)(order_status()), 40)
check("saga completes: order Confirmed", ob and ob["status"] == "Confirmed", str(ob))
check("saga trail recorded", ob and ob["saga"]["state"] == "Completed" and "AwaitingInventory" in ob["saga"]["history"], str(ob and ob["saga"]))
check("order total = subtotal - discount + shipping", abs(ob["total"] - (ob["subtotal"] - ob["discount"] + ob["shippingCost"])) < 0.01)
check("coupon + shipping applied", ob["couponCode"] == "WELCOME10" and ob["shippingCost"] > 0)
check("payment transaction ref stored", ob["transactionRef"] is not None)
check("tracking number from Shipping service", ob["trackingNumber"] and ob["trackingNumber"].startswith("ECM"))
s, pay, _ = call("GET", f"/api/v1/payments/order/{oid}", token=ctok); check("payment Succeeded (owner can read)", s == 200 and pay["status"] == "Succeeded", str(pay))
s, shp, _ = call("GET", f"/api/v1/shipments/order/{oid}", token=ctok); check("shipment created, carrier FedEx (express strategy)", s == 200 and shp["carrier"] == "FedEx", str(shp))
s, b, _ = call("GET", f"/api/v1/shipments/track/{ob['trackingNumber']}"); check("public tracking works", s == 200 and b["status"] == "Created")
cart_after = wait_for(lambda: (lambda r: r[1] if r[0] == 200 and r[1]["itemCount"] == 0 else None)(call("GET", "/api/v1/cart", token=ctok)), 30)
check("cart emptied by Kafka OrderPlaced event", cart_after is not None)
av2 = wait_for(lambda: (lambda a: a if a is not None and stock_before is not None and a == stock_before - 1 else None)(inv_available(pid_head)), 30)
check("stock reserved then committed (-1)", av2 == (stock_before or 0) - 1, f"{stock_before} -> {av2}")
nots = wait_for(lambda: (lambda r: r[1] if r[0] == 200 and any(n["type"] == "OrderConfirmed" for n in r[1]["items"]) else None)(call("GET", "/api/v1/notifications/mine", token=ctok)), 30)
check("notifications (Kafka) include OrderPlaced/OrderConfirmed/Welcome", nots and {"OrderConfirmed", "OrderPlaced"} <= {n["type"] for n in nots["items"]}, str(nots)[:200])
coupons = wait_for(lambda: (lambda r: r[1] if any(c["code"] == "WELCOME10" and c["usedCount"] >= 1 for c in r[1]) else None)(call("GET", "/api/v1/coupons", token=atok)), 30)
check("coupon redemption counted via Kafka OrderConfirmed", coupons is not None)
s, b, _ = call("GET", f"/api/v1/orders/{oid}", token=bob); check("another customer cannot read the order (403)", s == 403, str(s))
s, b, _ = call("GET", f"/api/v1/orders/{oid}", token=atok); check("admin can read the order", s == 200)
s, agg, _ = call("GET", f"/api/v1/aggregate/orders/{oid}", token=ctok); check("gateway aggregation: order+payment+shipment", s == 200 and agg["payment"]["status"] == "Succeeded" and agg["shipment"]["carrier"] == "FedEx", str(agg)[:200])

# ------------------------------------------------------------------ compensation paths
section("Order saga - failure paths and compensation")
def add_cart(tok, pid, qty): return call("POST", "/api/v1/cart/items", {"productId": pid, "quantity": qty}, token=tok)
pid_book = call("GET", "/api/v1/products?q=Pragmatic")[1]["items"][0]["id"]
sb = inv_available(pid_book)
add_cart(alice, pid_book, 1)
s, o2, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "paymentMethod": "card", "paymentToken": "tok_decline"}, token=alice); check("order with declined card accepted for processing (202)", s == 202, str(o2))
o2b = wait_for(lambda: (lambda o: o if o and o["status"] != "Pending" else None)(order_status(alice, o2["orderId"])), 40)
check("payment declined -> order Cancelled", o2b and o2b["status"] == "Cancelled" and "declined" in (o2b["failureReason"] or ""), str(o2b))
check("compensation path in saga trail", o2b and o2b["saga"]["state"] == "Cancelled" and "AwaitingPayment[PaymentFailed]" in o2b["saga"]["history"], str(o2b and o2b["saga"]))
sa = wait_for(lambda: (lambda a: a if a == sb else None)(inv_available(pid_book)), 30); check("reserved stock released after failed payment", sa == sb, f"{sb} -> {sa}")
nt = wait_for(lambda: (lambda r: r[1] if r[0] == 200 and any(n["type"] == "OrderCancelled" for n in r[1]["items"]) else None)(call("GET", "/api/v1/notifications/mine", token=alice)), 30); check("cancellation notification sent", nt is not None)

add_cart(alice, new_pid, 7)    # only 5 in stock
s, o3, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "paymentMethod": "cod"}, token=alice); check("order exceeding stock accepted for processing", s == 202, str(o3))
o3b = wait_for(lambda: (lambda o: o if o and o["status"] != "Pending" else None)(order_status(alice, o3["orderId"])), 40)
check("insufficient stock -> order Cancelled with reason", o3b and o3b["status"] == "Cancelled" and "Insufficient" in (o3b["failureReason"] or ""), str(o3b))
call("DELETE", "/api/v1/cart", token=alice)

add_cart(alice, pid_book, 1)
s, o4, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "paymentMethod": "upi", "paymentToken": "tok_flaky"}, token=alice)
o4b = wait_for(lambda: (lambda o: o if o and o["status"] != "Pending" else None)(order_status(alice, o4["orderId"])), 40)
check("flaky gateway succeeds after Polly retries", o4b and o4b["status"] == "Confirmed", str(o4b))

s, b, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "paymentMethod": "card", "paymentToken": "tok_ok"}, token=alice); check("empty cart cannot be ordered (422)", s == 422, str(s))
s, b, _ = call("POST", "/api/v1/orders", {"shippingAddress": addr, "paymentMethod": "bitcoin"}, token=alice); check("invalid payment method -> 400", s == 400, str(s))

# ------------------------------------------------------------------ cancel confirmed order (refund + restock)
section("Cancel a confirmed order (return saga: refund -> restock)")
sbefore = inv_available(pid_book)
s, b, _ = call("POST", f"/api/v1/orders/{o4['orderId']}/cancel", token=alice); check("cancel confirmed order accepted (202)", s == 202, str(b))
o4c = wait_for(lambda: (lambda o: o if o and o["status"] == "Cancelled" else None)(order_status(alice, o4["orderId"])), 40); check("order becomes Cancelled after refund+restock", o4c is not None)
s, p4, _ = call("GET", f"/api/v1/payments/order/{o4['orderId']}", token=alice); check("payment Refunded", s == 200 and p4["status"] == "Refunded", str(p4))
sres = wait_for(lambda: (lambda a: a if a is not None and sbefore is not None and a >= sbefore else None)(inv_available(pid_book)), 20); check("stock restocked", sres is not None and sres >= sbefore, f"{sbefore}->{sres}")

# ------------------------------------------------------------------ shipping progression, review, return
section("Delivery, reviews and returns/refunds")
s, shp, _ = call("GET", f"/api/v1/shipments/order/{oid}", token=atok); sid = shp["id"]
s, b, _ = call("POST", f"/api/v1/shipments/{sid}/status", {"status": "Delivered"}, token=atok); check("illegal transition Created->Delivered rejected (422)", s == 422, str(s))
for st in ["Packed", "Shipped", "OutForDelivery", "Delivered"]:
    s, b, _ = call("POST", f"/api/v1/shipments/{sid}/status", {"status": st, "note": "e2e"}, token=mtok); check(f"shipment -> {st}", s == 200, str(b))
od = wait_for(lambda: (lambda o: o if o and o["status"] == "Delivered" else None)(order_status()), 30); check("order status follows shipment (Delivered) via Kafka", od is not None)
s, b, _ = call("POST", f"/api/v1/reviews/product/{pid_head}", {"rating": 5, "title": "Great", "comment": "Sounds great"}, token=bob); check("non-purchaser cannot review (422)", s == 422, str(s))
s, b, _ = call("POST", f"/api/v1/reviews/product/{pid_head}", {"rating": 9}, token=ctok); check("rating out of range rejected (400)", s in (400, 422), str(s))
base = call("GET", f"/api/v1/reviews/product/{pid_head}/summary")[1]
s, rv, _ = call("POST", f"/api/v1/reviews/product/{pid_head}", {"rating": 4, "title": "Very good", "comment": "Verified buyer review"}, token=ctok); check("verified purchaser can review (OAuth2 client-credentials call to Order)", s == 201 and rv["isVerifiedPurchase"], str(rv))
s, b, _ = call("POST", f"/api/v1/reviews/product/{pid_head}", {"rating": 4}, token=ctok); check("second review by same user -> 409", s == 409, str(s))
def rating(): s, b, _ = call("GET", f"/api/v1/products/{pid_head}"); return b
exp_count = base["count"] + 1; exp_avg = round((base["average"] * base["count"] + 4) / exp_count, 2)
rr = wait_for(lambda: (lambda p: p if p["ratingCount"] == exp_count and abs(p["averageRating"] - exp_avg) < 0.02 else None)(rating()), 30)
check("Catalog rating aggregate updated via Kafka ProductRatingChanged", rr is not None, str(rating()))
s, sm, _ = call("GET", f"/api/v1/reviews/product/{pid_head}/summary"); check("review summary (Dapper)", s == 200 and sm["count"] == exp_count and abs(sm["average"] - exp_avg) < 0.02, str(sm))
s, b, _ = call("POST", f"/api/v1/reviews/{rv['id']}/helpful", token=bob); check("helpful vote", s == 200 and b["helpfulCount"] == 1, str(b))

order_items = order_status()["items"]
head_item = [i for i in order_items if i["productId"] == pid_head][0]
s, b, _ = call("POST", f"/api/v1/orders/{oid}/returns", {"reason": "Changed my mind", "items": [{"orderItemId": head_item["id"], "quantity": 5}]}, token=ctok); check("over-quantity return rejected (422)", s == 422, str(s))
sbh = inv_available(pid_head)
s, rq, _ = call("POST", f"/api/v1/orders/{oid}/returns", {"reason": "Not as expected", "items": [{"orderItemId": head_item["id"], "quantity": 1}]}, token=ctok); check("request return -> 201 Requested", s == 201, str(rq))
rid = rq["returnId"]
s, b, _ = call("POST", f"/api/v1/returns/{rid}/receive", {}, token=atok); check("cannot receive before approval (409)", s == 409, str(s))
s, b, _ = call("POST", f"/api/v1/returns/{rid}/approve", {"note": "ok"}, token=ctok); check("customer cannot approve (403)", s == 403, str(s))
s, b, _ = call("POST", f"/api/v1/returns/{rid}/approve", {"note": "ok"}, token=atok); check("staff approves return", s == 200 and b["status"] == "Approved", str(b))
s, b, _ = call("POST", f"/api/v1/returns/{rid}/receive", {"note": "received"}, token=atok); check("goods received -> RefundPending", s == 200 and b["status"] == "RefundPending", str(b))
rdone = wait_for(lambda: (lambda r: r[1] if r[0] == 200 and r[1]["status"] == "Completed" else None)(call("GET", f"/api/v1/returns/{rid}", token=ctok)), 40)
check("return saga Completed (refund + restock)", rdone is not None, str(call("GET", f"/api/v1/returns/{rid}", token=ctok)[1]))
s, pay, _ = call("GET", f"/api/v1/payments/order/{oid}", token=ctok); check("payment PartiallyRefunded with refund record", s == 200 and pay["status"] in ("PartiallyRefunded", "Refunded") and pay["refundedAmount"] > 0, str(pay))
rs = wait_for(lambda: (lambda a: a if a == sbh + 1 else None)(inv_available(pid_head)), 20); check("returned item restocked (+1)", rs == (sbh or 0) + 1, f"{sbh}->{rs}")
ob2 = order_status(); check("order status PartiallyReturned/Returned", ob2["status"] in ("PartiallyReturned", "Returned"), ob2["status"])
nr = wait_for(lambda: (lambda r: r[1] if r[0] == 200 and any(n["type"] == "RefundIssued" for n in r[1]["items"]) else None)(call("GET", "/api/v1/notifications/mine", token=ctok)), 30); check("refund notification sent", nr is not None)

# ------------------------------------------------------------------ admin
section("Admin dashboard, inventory, audit")
s, dash, _ = call("GET", "/api/v1/admin/dashboard", token=atok); check("admin dashboard aggregates all services", s == 200 and dash["sales"]["totalOrders"] >= 4 and dash["catalog"]["totalProducts"] >= 30 and dash["users"]["totalUsers"] >= 5, str(dash)[:300])
check("dashboard: revenue, top products, orders by status", dash["sales"]["revenue"] > 0 and dash["sales"]["topProducts"] and "Cancelled" in dash["sales"]["ordersByStatus"])
check("dashboard: payments + reviews + low stock sections", dash["payments"]["byStatus"] and dash["reviews"]["totalReviews"] >= 1 and isinstance(dash["lowStock"], list))
s, b, _ = call("GET", "/api/v1/admin/dashboard", token=ctok); check("customer cannot open dashboard (403)", s == 403, str(s))
s, b, _ = call("GET", "/api/v1/orders?status=Cancelled&pageSize=5", token=atok); check("staff searches orders (Dapper)", s == 200 and b["totalCount"] >= 2)
s, b, _ = call("GET", "/api/v1/inventory?q=E2E", token=mtok); check("staff inventory list", s == 200 and b["totalCount"] >= 1)
s, b, _ = call("POST", f"/api/v1/inventory/{new_pid}/adjust", {"delta": -100, "reason": "invalid"}, token=mtok); check("adjust below reserved/zero rejected or allowed consistently", s in (200, 422))
s, b, _ = call("POST", f"/api/v1/inventory/{new_pid}/adjust", {"delta": 10, "reason": "recount"}, token=mtok); check("stock adjustment", s == 200, str(b))
audit = wait_for(lambda: (lambda r: r[1] if r[0] == 200 and r[1]["totalCount"] >= 1 else None)(call("GET", "/api/v1/notifications/audit", token=atok)), 30); check("audit log filled from Kafka audit-events", audit is not None)
s, b, _ = call("POST", "/api/v1/products/bulk-price", {"categoryId": cats[0]["id"], "percentChange": 0}, token=atok); check("bulk price update (ExecuteUpdate)", s == 200, str(b))
s, b, _ = call("DELETE", f"/api/v1/products/{new_pid}", token=mtok); check("manager cannot delete product (403)", s == 403, str(s))
s, b, _ = call("DELETE", f"/api/v1/products/{new_pid}", token=atok); check("admin soft-deletes product", s == 204)
s, b, _ = call("GET", f"/api/v1/products/{new_pid}"); check("deleted product -> 404", s == 404)
s, b, _ = call("GET", f"/api/v1/products/by-sku/{sku}", token=atok); check("raw-SQL SKU lookup sees soft-deleted row", s == 200 and b["isDeleted"], str(b))

# ------------------------------------------------------------------ logout / revocation
section("Logout & token revocation")
s, b, _ = call("GET", "/api/v1/customers/me", token=bob); check("token valid before logout", s == 200)
s, b, _ = call("POST", "/api/v1/auth/logout", token=bob); check("logout -> 204", s == 204, str(s))
s, b, _ = call("GET", "/api/v1/customers/me", token=bob); check("revoked token rejected by gateway (401)", s == 401, str(s))

if os.environ.get("E2E_RECORD"):
    json.dump(OBSERVED, open(os.environ["E2E_RECORD"], "w"), indent=1, default=str); print("recorded", len(OBSERVED), "observed operations ->", os.environ["E2E_RECORD"])
print(f"\n==== RESULT: {passed} passed, {failed} failed ====")
if failures: print("Failed checks:\n  - " + "\n  - ".join(failures))
sys.exit(1 if failed else 0)
