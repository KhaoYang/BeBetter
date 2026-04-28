import os
import uuid
from pathlib import Path

from fastapi import UploadFile

MAX_FILE_SIZE = 20 * 1024 * 1024
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "./uploads"))


def save_upload(file: UploadFile) -> tuple[str, int]:
    data = file.file.read()
    size = len(data)
    if size > MAX_FILE_SIZE:
        raise ValueError("File exceeds 20MB limit")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(file.filename or "").suffix
    stored_name = f"{uuid.uuid4()}{suffix}"
    path = UPLOAD_DIR / stored_name
    path.write_bytes(data)
    return stored_name, size
