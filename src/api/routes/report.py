import logging
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from src.services.report_generator import generate_disease_report

logger = logging.getLogger(__name__)
router = APIRouter(tags=["report"])


class ReportRequest(BaseModel):
    disease_name: str
    plant: Optional[str] = None


@router.post("/report")
async def create_disease_report(body: ReportRequest):
    try:
        return generate_disease_report(
            disease_name=body.disease_name,
            plant=body.plant,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        logger.exception("Unexpected error in /api/report")
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {exc}")
