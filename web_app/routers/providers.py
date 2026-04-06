from fastapi import APIRouter, Depends, HTTPException
from typing import List
from services.sdmx_service import SDMXService
from models.responses import ProviderListResponse
from dependencies import get_sdmx_service

router = APIRouter(prefix="/providers", tags=["providers"])

@router.get("/", response_model=ProviderListResponse)
async def list_providers(
    service: SDMXService = Depends(get_sdmx_service)
):
    """List SDMX providers."""
    providers = service.team.list_available_providers()
    return ProviderListResponse(
        all_providers=providers,
        active_providers = service.team.active_providers,
    )
