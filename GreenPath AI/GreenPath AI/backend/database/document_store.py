"""
GreenPath AI — Lightweight Persistent Document Store
Replaces removed Beanie/MongoDB calls for analysis, chatbot, predictions, and reports
so all routers work reliably with or without an external MongoDB/MySQL server.
"""

import json
import os
import threading
import uuid
from datetime import datetime
from typing import Any, Callable, Dict, List, Optional, Type, TypeVar

from pydantic import BaseModel
from backend.config import settings

T = TypeVar("T", bound=BaseModel)

_LOCK = threading.Lock()
_STORE_DIR = os.path.join(settings.OUTPUT_FOLDER, ".store")


def _collection_path(collection: str) -> str:
    os.makedirs(_STORE_DIR, exist_ok=True)
    return os.path.join(_STORE_DIR, f"{collection}.json")


def _read_all(collection: str) -> Dict[str, Dict[str, Any]]:
    path = _collection_path(collection)
    if not os.path.exists(path):
        return {}
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def _write_all(collection: str, data: Dict[str, Dict[str, Any]]) -> None:
    path = _collection_path(collection)
    tmp_path = f"{path}.tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(data, f, default=str, ensure_ascii=False)
    os.replace(tmp_path, path)


def insert_doc(collection: str, model: BaseModel) -> str:
    """Assign an ID if missing and persist a Pydantic document."""
    doc_id = str(getattr(model, "id", None) or uuid.uuid4().hex)
    setattr(model, "id", doc_id)
    payload = model.model_dump(mode="json")
    payload["id"] = doc_id
    with _LOCK:
        all_docs = _read_all(collection)
        all_docs[doc_id] = payload
        _write_all(collection, all_docs)
    return doc_id


def save_doc(collection: str, model: BaseModel) -> str:
    """Update an existing persisted Pydantic document."""
    return insert_doc(collection, model)


def get_doc(collection: str, doc_id: str, model_cls: Type[T]) -> Optional[T]:
    """Fetch a single document by ID."""
    with _LOCK:
        all_docs = _read_all(collection)
        raw = all_docs.get(str(doc_id))
    if not raw:
        return None
    return model_cls.model_validate(raw)


def find_one_doc(
    collection: str,
    model_cls: Type[T],
    predicate: Callable[[Dict[str, Any]], bool],
) -> Optional[T]:
    """Return the first document matching predicate."""
    with _LOCK:
        all_docs = _read_all(collection)
        for raw in all_docs.values():
            if predicate(raw):
                return model_cls.model_validate(raw)
    return None


def list_docs(
    collection: str,
    model_cls: Type[T],
    predicate: Optional[Callable[[Dict[str, Any]], bool]] = None,
    sort_desc: bool = True,
) -> List[T]:
    """List documents, optionally filtered and sorted by created_at."""
    with _LOCK:
        all_docs = _read_all(collection)
        raws = list(all_docs.values())

    if predicate:
        raws = [r for r in raws if predicate(r)]

    if sort_desc:
        raws.sort(key=lambda r: str(r.get("created_at") or ""), reverse=True)

    return [model_cls.model_validate(r) for r in raws]


def delete_doc(collection: str, doc_id: str) -> bool:
    """Delete a document by ID."""
    with _LOCK:
        all_docs = _read_all(collection)
        if str(doc_id) not in all_docs:
            return False
        del all_docs[str(doc_id)]
        _write_all(collection, all_docs)
    return True
