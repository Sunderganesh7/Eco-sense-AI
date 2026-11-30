"""
GreenPath AI — Tree Species Detection Router (FastAPI)
Migrated from Flask app.py (/api/detect-tree-species) preserving the exact
YOLOv8 tree_species.pt inference, botanical info, and response format.
"""

import os
import uuid
import shutil
import asyncio
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse

from backend.config import settings
from backend.services.tree_species_service import detect_tree_species
from backend.services.inference_lock import get_inference_semaphore

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Tree Species"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}


@router.post("/api/detect-tree-species")
@router.post("/api/detect_tree_species")
async def api_detect_tree_species(image: UploadFile = File(...)):
    """
    Detect tree species from an uploaded image using models/tree_species.pt.
    Matches the original Flask /api/detect-tree-species contract.
    """
    if not image or not image.filename:
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "No image uploaded or filename empty."},
        )

    ext = os.path.splitext(image.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "message": f"Unsupported image format '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS)}",
            },
        )

    os.makedirs(settings.UPLOAD_FOLDER, exist_ok=True)
    os.makedirs(settings.OUTPUT_FOLDER, exist_ok=True)

    safe_filename = f"species_{uuid.uuid4().hex}{ext}"
    image_path = os.path.join(settings.UPLOAD_FOLDER, safe_filename)

    try:
        with open(image_path, "wb") as f:
            shutil.copyfileobj(image.file, f)

        async with get_inference_semaphore():
            results = await asyncio.to_thread(
                detect_tree_species, image_path, settings.OUTPUT_FOLDER
            )
        results["uploaded_image_url"] = f"/uploads/{safe_filename}"
        return JSONResponse(status_code=200, content=results)
    except FileNotFoundError as e:
        if os.path.exists(image_path):
            os.remove(image_path)
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        if os.path.exists(image_path):
            os.remove(image_path)
        logger.error(f"Tree species inference failure: {e}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"success": False, "message": f"Inference failure: {str(e)}"},
        )
