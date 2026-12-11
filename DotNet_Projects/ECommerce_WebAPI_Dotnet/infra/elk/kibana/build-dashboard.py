#!/usr/bin/env python3
"""Generates ecom-dashboard.ndjson (Kibana 8.x saved objects): data view, saved searches, visualizations, the "E-Commerce Operations" dashboard.
Run:  python3 build-dashboard.py  &&  ../../../scripts/kibana-import.sh      (the generated .ndjson is committed, so this is only needed to change the dashboard)"""
import json, pathlib
DV = "ecom-logs-dv"
objs = []

def ref_dv(name="kibanaSavedObjectMeta.searchSourceJSON.index"):
    return [{"name": name, "type": "index-pattern", "id": DV}]

def search_source(query="", filt=None):
    return json.dumps({"query": {"query": query, "language": "kuery"}, "filter": filt or [], "indexRefName": "kibanaSavedObjectMeta.searchSourceJSON.index"})

def vis(id_, title, vtype, aggs, params, query=""):
    objs.append({"id": id_, "type": "visualization", "attributes": {
        "title": title, "visState": json.dumps({"title": title, "type": vtype, "aggs": aggs, "params": params}),
        "uiStateJSON": "{}", "description": "", "version": 1,
        "kibanaSavedObjectMeta": {"searchSourceJSON": search_source(query)}},
        "references": ref_dv(), "coreMigrationVersion": "8.8.0", "typeMigrationVersion": "8.5.0"})

cnt = lambda i="1": {"id": i, "enabled": True, "type": "count", "params": {}, "schema": "metric"}
def terms(i, field, size=10, schema="segment", order="desc", other=False):
    return {"id": i, "enabled": True, "type": "terms", "params": {"field": field, "size": size, "order": order, "orderBy": "1", "otherBucket": other, "otherBucketLabel": "Other", "missingBucket": False}, "schema": schema}
def dh(i="2", schema="segment"):
    return {"id": i, "enabled": True, "type": "date_histogram", "params": {"field": "@timestamp", "useNormalizedEsInterval": True, "interval": "auto", "drop_partials": False, "min_doc_count": 1, "extended_bounds": {}}, "schema": schema}

AX = lambda pos: {"id": "CategoryAxis-1", "type": "category", "position": pos, "show": True, "style": {}, "scale": {"type": "linear"}, "labels": {"show": True, "filter": True, "truncate": 100}, "title": {}}
VAX = {"id": "ValueAxis-1", "name": "LeftAxis-1", "type": "value", "position": "left", "show": True, "style": {}, "scale": {"type": "linear", "mode": "normal"}, "labels": {"show": True, "rotate": 0, "filter": False, "truncate": 100}, "title": {"text": "Count"}}
def xy(kind, mode="stacked", pos="bottom", extra=None, vtype=None):
    p = {"type": kind, "grid": {"categoryLines": False}, "categoryAxes": [AX(pos)], "valueAxes": [VAX],
         "seriesParams": [{"show": True, "type": vtype or ("histogram" if kind == "histogram" else "line"), "mode": mode, "data": {"label": "Count", "id": "1"}, "valueAxis": "ValueAxis-1", "drawLinesBetweenPoints": True, "lineWidth": 2, "showCircles": True, "interpolate": "linear"}],
         "addTooltip": True, "addLegend": True, "legendPosition": "right", "times": [], "addTimeMarker": False, "labels": {"show": False}, "thresholdLine": {"show": False, "value": 10, "width": 1, "style": "full", "color": "#E7664C"}}
    p.update(extra or {}); return p
pie = {"type": "pie", "addTooltip": True, "addLegend": True, "legendPosition": "right", "isDonut": True, "labels": {"show": False, "values": True, "last_level": True, "truncate": 100}}
metric = lambda color_ranges=None: {"addTooltip": True, "addLegend": False, "type": "metric", "metric": {"percentageMode": False, "useRanges": False, "colorSchema": "Green to Red", "metricColorMode": "None", "colorsRange": [{"from": 0, "to": 10000}], "labels": {"show": True}, "invertColors": False, "style": {"bgFill": "#000", "bgColor": False, "labelColor": False, "subText": "", "fontSize": 40}}}
table = {"perPage": 10, "showPartialRows": False, "showMetricsAtAllLevels": False, "showTotal": False, "totalFunc": "sum", "percentageCol": "", "showToolbar": False}

# ---- data view
objs.append({"id": DV, "type": "index-pattern", "attributes": {"title": "ecom-logs-*", "timeFieldName": "@timestamp", "name": "E-Commerce logs"}, "references": [], "coreMigrationVersion": "8.8.0", "typeMigrationVersion": "8.0.0"})

# ---- KPIs
vis("ecom-kpi-total", "Total log events", "metric", [cnt()], metric())
vis("ecom-kpi-fail", "Failure events", "metric", [cnt()], metric(), 'fields.EventOutcome : "failure"')
vis("ecom-kpi-5xx", "HTTP 5xx responses", "metric", [cnt()], metric(), 'fields.EventCategory : "http" and fields.Status >= 500')
vis("ecom-kpi-ui", "Browser (web-ui) errors", "metric", [cnt()], metric(), 'fields.Service : "web-ui" and level : "Error"')
# ---- charts
vis("ecom-vol-level", "Log volume by level", "histogram", [cnt(), dh(), terms("3", "level", 6, "group")], xy("histogram"))
vis("ecom-fail-time", "Failures over time (by category)", "histogram", [cnt(), dh(), terms("3", "fields.EventCategory", 8, "group")], xy("histogram"), 'fields.EventOutcome : "failure"')
vis("ecom-by-service", "Events per service", "pie", [cnt(), terms("2", "fields.Service", 15)], pie)
vis("ecom-outcome-cat", "Success vs failure by category", "histogram", [cnt(), terms("2", "fields.EventCategory", 12), terms("3", "fields.EventOutcome", 3, "group")], xy("histogram", "stacked", "bottom"))
vis("ecom-http-status", "HTTP status codes", "pie", [cnt(), terms("2", "fields.Status", 10)], pie, 'fields.EventCategory : "http"')
vis("ecom-latency", "HTTP latency by service (avg & p95 ms)", "line",
    [{"id": "1", "enabled": True, "type": "avg", "params": {"field": "fields.Elapsed"}, "schema": "metric"},
     {"id": "4", "enabled": True, "type": "percentiles", "params": {"field": "fields.Elapsed", "percents": [95]}, "schema": "metric"},
     dh(), terms("3", "fields.Service", 11, "group")], {**xy("line", "normal"), "valueAxes": [{**VAX, "title": {"text": "ms"}}], "seriesParams": [{"show": True, "type": "line", "mode": "normal", "data": {"label": "Avg Elapsed", "id": "1"}, "valueAxis": "ValueAxis-1", "drawLinesBetweenPoints": True, "lineWidth": 2, "showCircles": False, "interpolate": "linear"}]}, 'fields.EventCategory : "http"')
vis("ecom-slow", "Slowest endpoints (avg ms)", "table",
    [{"id": "1", "enabled": True, "type": "avg", "params": {"field": "fields.Elapsed"}, "schema": "metric"}, cnt("3"), terms("2", "fields.Path", 10, "bucket")], table, 'fields.EventCategory : "http"')
vis("ecom-saga", "Order saga transitions", "table", [cnt(), terms("2", "fields.From", 12, "bucket"), terms("3", "fields.SagaEvent", 12, "bucket"), terms("4", "fields.To", 12, "bucket")], {**table, "perPage": 12}, 'fields.EventCategory : "saga" and fields.EventAction : "transition"')
vis("ecom-broker", "Messaging activity (Kafka / RabbitMQ / outbox / inbox)", "table", [cnt(), terms("2", "fields.EventCategory", 6, "bucket"), terms("3", "fields.EventAction", 12, "bucket"), terms("4", "fields.EventOutcome", 3, "bucket")], {**table, "perPage": 14}, 'fields.EventCategory : ("kafka" or "rabbitmq" or "outbox" or "inbox")')
vis("ecom-domain", "Payments, inventory, shipping & auth", "histogram", [cnt(), terms("2", "fields.EventAction", 14), terms("3", "fields.EventOutcome", 3, "group")], xy("histogram"), 'fields.EventCategory : ("payment" or "inventory" or "shipping" or "auth")')
vis("ecom-top-fail", "Top failure reasons", "table", [cnt(), terms("2", "fields.EventCategory", 10, "bucket"), terms("3", "fields.EventAction", 10, "bucket"), terms("4", "fields.Reason", 10, "bucket")], {**table, "perPage": 10}, 'fields.EventOutcome : "failure"')
vis("ecom-ui-units", "Browser events by unit", "histogram", [cnt(), terms("2", "fields.Unit", 8), terms("3", "level", 4, "group")], xy("histogram"), 'fields.Service : "web-ui"')

# ---- saved search: recent failures
objs.append({"id": "ecom-recent-failures", "type": "search", "attributes": {
    "title": "Recent failures and errors", "description": "", "columns": ["fields.Service", "level", "message", "fields.CorrelationId"], "sort": [["@timestamp", "desc"]], "grid": {}, "hideChart": True,
    "kibanaSavedObjectMeta": {"searchSourceJSON": search_source('fields.EventOutcome : "failure" or level : ("Error" or "Fatal")')}},
    "references": ref_dv(), "coreMigrationVersion": "8.8.0", "typeMigrationVersion": "10.4.0"})

# ---- saved search: every log line (the "Kibana logs" view in Discover)
objs.append({"id": "ecom-all-logs", "type": "search", "attributes": {
    "title": "All logs (every service + browser)", "description": "Full log stream. Add filters on fields.Service, fields.EventCategory, fields.CorrelationId; click a row to see every field.",
    "columns": ["fields.Service", "level", "fields.EventCategory", "fields.EventAction", "message", "fields.CorrelationId"], "sort": [["@timestamp", "desc"]], "grid": {}, "hideChart": False,
    "kibanaSavedObjectMeta": {"searchSourceJSON": search_source("")}},
    "references": ref_dv(), "coreMigrationVersion": "8.8.0", "typeMigrationVersion": "10.4.0"})

# ---- dashboard layout (48-col grid)
layout = [  # (id, type, x, y, w, h)
    ("ecom-kpi-total", "visualization", 0, 0, 12, 7), ("ecom-kpi-fail", "visualization", 12, 0, 12, 7), ("ecom-kpi-5xx", "visualization", 24, 0, 12, 7), ("ecom-kpi-ui", "visualization", 36, 0, 12, 7),
    ("ecom-vol-level", "visualization", 0, 7, 30, 14), ("ecom-by-service", "visualization", 30, 7, 18, 14),
    ("ecom-outcome-cat", "visualization", 0, 21, 30, 14), ("ecom-http-status", "visualization", 30, 21, 18, 14),
    ("ecom-fail-time", "visualization", 0, 35, 48, 12),
    ("ecom-latency", "visualization", 0, 47, 30, 14), ("ecom-slow", "visualization", 30, 47, 18, 14),
    ("ecom-saga", "visualization", 0, 61, 24, 15), ("ecom-broker", "visualization", 24, 61, 24, 15),
    ("ecom-domain", "visualization", 0, 76, 30, 14), ("ecom-ui-units", "visualization", 30, 76, 18, 14),
    ("ecom-top-fail", "visualization", 0, 90, 48, 13),
    ("ecom-recent-failures", "search", 0, 103, 48, 16),
]
panels, refs = [], []
for i, (oid, typ, x, y, w, h) in enumerate(layout):
    panels.append({"version": "8.15.3", "type": typ, "gridData": {"x": x, "y": y, "w": w, "h": h, "i": str(i)}, "panelIndex": str(i), "embeddableConfig": {}, "panelRefName": f"panel_{i}"})
    refs.append({"name": f"panel_{i}", "type": typ, "id": oid})
objs.append({"id": "ecom-operations", "type": "dashboard", "attributes": {
    "title": "E-Commerce Operations", "description": "Service logs, failures, HTTP, messaging, saga, payments, inventory, shipping, auth and browser errors.",
    "panelsJSON": json.dumps(panels), "optionsJSON": json.dumps({"useMargins": True, "syncColors": False, "syncCursor": True, "syncTooltips": False, "hidePanelTitles": False}),
    "timeRestore": True, "timeTo": "now", "timeFrom": "now-24h", "refreshInterval": {"pause": False, "value": 30000}, "version": 1,
    "kibanaSavedObjectMeta": {"searchSourceJSON": json.dumps({"query": {"query": "", "language": "kuery"}, "filter": []})}},
    "references": refs, "coreMigrationVersion": "8.8.0", "typeMigrationVersion": "10.2.0"})

out = pathlib.Path(__file__).with_name("ecom-dashboard.ndjson")
out.write_text("\n".join(json.dumps(o) for o in objs) + "\n")
print(f"wrote {out} ({len(objs)} objects)")
