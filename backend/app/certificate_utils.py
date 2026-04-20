import hashlib
import uuid

SECRET_KEY = "skillarena_super_secret_key"

def generate_certificate_uid():
    return str(uuid.uuid4())

def generate_verification_hash(user_id, course_id, certificate_uid):
    raw = f"{user_id}-{course_id}-{certificate_uid}-{SECRET_KEY}"
    return hashlib.sha256(raw.encode()).hexdigest()