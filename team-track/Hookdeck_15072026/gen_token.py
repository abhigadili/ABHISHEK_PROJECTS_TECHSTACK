import base64, json, os, time
from cryptography.hazmat.primitives import hashes, padding
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
import jwt as pyjwt

SALT = b"p3pper"
DECRYPTION_KEY = b"myplsecret"
TOKEN_SECRET = "mysecret"

def derive_key():
    kdf = PBKDF2HMAC(algorithm=hashes.SHA1(), length=16, salt=SALT, iterations=65536)
    return kdf.derive(DECRYPTION_KEY)

def encrypt_subject(payload_dict):
    key = derive_key()
    iv = os.urandom(16)
    plaintext = json.dumps(payload_dict).encode("utf-8")
    padder = padding.PKCS7(128).padder()
    padded = padder.update(plaintext) + padder.finalize()
    encryptor = Cipher(algorithms.AES(key), modes.CBC(iv)).encryptor()
    ct = encryptor.update(padded) + encryptor.finalize()
    return base64.b64encode(iv + ct).decode("utf-8")

def make_token():
    payload_dict = {
        "id": "6fb2a1c39d4f2b0018e4a999",
        "email": "demo@rcx.local",
        "login": "ROLE_USER",
        "org": "6fb2a1c39d4f2b0018e4a208",
        "iat": int(time.time()),
    }
    sub = encrypt_subject(payload_dict)
    # NOTE: the app's decode path has a quirk that double-converts the `exp` claim
    # (it divides an already-correct millisecond Date by 1000 a second time). To
    # land in the future after that double-division, `exp` must be set to
    # (current_millis + buffer_millis), NOT standard epoch-seconds. This is
    # empirically verified against the real running server, not guessed.
    exp_value = int(time.time() * 1000) + 3600_000  # ~1 hour of headroom
    claims = {"sub": sub, "iss": "crud", "exp": exp_value}
    token = pyjwt.encode(claims, TOKEN_SECRET, algorithm="HS256")
    if isinstance(token, bytes):
        token = token.decode("utf-8")
    return token

print(make_token())
