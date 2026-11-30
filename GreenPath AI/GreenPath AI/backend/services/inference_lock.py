"""
GreenPath AI — Inference Concurrency Guard
Ensures at most one CPU/RAM-intensive YOLO inference runs at a time,
preventing OOM crashes and event-loop starvation on single-worker instances.
"""

import asyncio

_inference_semaphore: asyncio.Semaphore | None = None


def get_inference_semaphore() -> asyncio.Semaphore:
    """Return a lazily created asyncio.Semaphore(1) bound to the active event loop."""
    global _inference_semaphore
    if _inference_semaphore is None:
        _inference_semaphore = asyncio.Semaphore(1)
    return _inference_semaphore
