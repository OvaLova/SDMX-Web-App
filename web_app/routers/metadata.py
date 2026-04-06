from fastapi import APIRouter, Depends, HTTPException
from services.sdmx_service import SDMXService
from typing import List, Optional, Dict
from models.responses import (
    SingleMetadataResponse,
    AttributeDetail,
    DimensionDetail,
    MeasureDetail,
)
from models.requests import BatchMetadataRequest
from dependencies import get_sdmx_service


router = APIRouter(prefix="/metadata", tags=["metadata"])


@router.get("/{provider}/{flow_id}", response_model=SingleMetadataResponse)
async def get_flow_metadata(
    provider: str, flow_id: str, service: SDMXService = Depends(get_sdmx_service)
):
    """Get detailed metadata for a specific flow."""
    try:
        metadata = service.explorer.get_flow_metadata(
            provider=provider, flow_id=flow_id
        )
        return SingleMetadataResponse(**metadata.summary())
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@router.post("/", response_model=List[SingleMetadataResponse])
async def get_metadata(
    request: BatchMetadataRequest, service: SDMXService = Depends(get_sdmx_service)
):
    """Get metadata for multiple flows in batch."""
    try:
        # Convert list of requests to format expected by the service
        providers = list(set(r.provider for r in request.requests))
        flow_dict = {}
        for r in request.requests:
            if r.provider not in flow_dict:
                flow_dict[r.provider] = []
            if r.flow_id not in flow_dict[r.provider]:
                flow_dict[r.provider].append(r.flow_id)

        # Get batch metadata
        batch_metadata = service.explorer.get_metadata(
            providers=providers, flow_ids=flow_dict
        )

        # Convert to response format
        results = []
        for provider, flows in batch_metadata.data.items():
            for flow_id, metadata in flows.items():
                results.append(SingleMetadataResponse(**metadata.summary()))

        return results

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@router.get(
    "/{provider}/{flow_id}/dimensions/{dimension_id}", response_model=DimensionDetail
)
async def get_dimension_detail(
    provider: str,
    flow_id: str,
    dimension_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get detailed information about a dimension."""
    try:
        metadata = service.explorer.get_flow_metadata(
            provider=provider, flow_id=flow_id
        )
        return service.explorer.get_dimension_detail(
            metadata=metadata, dimension_id=dimension_id
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{provider}/{flow_id}/dimensions", response_model=List[DimensionDetail])
async def get_dimensions_details(
    provider: str,
    flow_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get detailed information about all dimensions."""
    try:
        metadata = service.explorer.get_flow_metadata(
            provider=provider, flow_id=flow_id
        )
        return [
            service.explorer.get_dimension_detail(metadata=metadata, dimension_id=d.id)
            for d in metadata.dimensions
        ]
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get(
    "/{provider}/{flow_id}/attributes/{attribute_id}", response_model=AttributeDetail
)
async def get_attribute_detail(
    provider: str,
    flow_id: str,
    attribute_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get detailed information about an attribute."""
    try:
        metadata = service.explorer.get_flow_metadata(provider, flow_id)
        return service.explorer.get_attribute_detail(
            metadata=metadata, attribute_id=attribute_id
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{provider}/{flow_id}/attributes", response_model=List[AttributeDetail])
async def get_attributes_details(
    provider: str,
    flow_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get detailed information about all attributes."""
    try:
        metadata = service.explorer.get_flow_metadata(provider, flow_id)
        return [
            service.explorer.get_attribute_detail(metadata=metadata, attribute_id=d.id)
            for d in metadata.attributes
        ]
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{provider}/{flow_id}/measures/{measure_id}", response_model=MeasureDetail)
async def get_measure_detail(
    provider: str,
    flow_id: str,
    measure_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get detailed information about a measure."""
    try:
        metadata = service.explorer.get_flow_metadata(provider, flow_id)
        return service.explorer.get_measure_detail(
            metadata=metadata, measure_id=measure_id
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{provider}/{flow_id}/measures", response_model=List[MeasureDetail])
async def get_measures_details(
    provider: str,
    flow_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get detailed information about all measures."""
    try:
        metadata = service.explorer.get_flow_metadata(provider, flow_id)
        return [
            service.explorer.get_measure_detail(metadata=metadata, measure_id=d.id)
            for d in metadata.measures
        ]
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
