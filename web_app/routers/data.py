from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Optional
from services.sdmx_service import SDMXService
from services.sdmx_client import QueryConstructor
from models.responses import DataQueryResponse
from models.requests import DataQueryRequest
from dependencies import get_sdmx_service


router = APIRouter(prefix="/data", tags=["data"])


@router.post("/{provider}/{flow_id}", response_model=DataQueryResponse)
async def get_data(
    request: DataQueryRequest,
    provider: str,
    flow_id: str,
    service: SDMXService = Depends(get_sdmx_service),
):
    """
    Get data for a specific flow.

    Request body example:
    {
        "key": {
            "FREQ": ["A"],
            "CURRENCY": ["USD"],
            "CURRENCY_DENOM": ["EUR"]
        },
        "params": {
            "startPeriod": "2020",
            "endPeriod": "2024"
        },
        "preview": 0
    }
    """
    try:
        # Get flow metadata
        metadata = service.explorer.get_flow_metadata(
            provider=provider, flow_id=flow_id
        )

        # Create query constructor
        query_constructor = QueryConstructor(
            provider=provider, flow_id=flow_id, metadata=metadata, team=service.team
        )

        # Execute query
        data = query_constructor.query(
            key=request.key, params=request.params, preview=request.preview
        )

        return DataQueryResponse(
            data=data,
            flow_id=flow_id,
            provider=provider,
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")
