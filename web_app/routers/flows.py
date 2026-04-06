from fastapi import APIRouter, Depends, Query
from typing import List, Optional
from services.sdmx_service import SDMXService
from models.responses import FlowInfo, SearchResponse
from dependencies import get_sdmx_service


router = APIRouter(prefix="/flows", tags=["flows"])


@router.get("/all", response_model=SearchResponse)
async def get_flows(
    providers: Optional[str] = Query(
        None, description="Comma-separated providers to filter by"
    ),
    service: SDMXService = Depends(get_sdmx_service),
):
    """Get all data flows, optionally filtered by providers."""

    # Parse providers if provided
    provider_list = [p.strip() for p in providers.split(",")] if providers else None

    # Get flows (filtered by providers if specified)
    if provider_list:
        flows, _ = service.discoverer.list_dataflows(provider_list)
    else:
        # flows, _ = service.discoverer.list_dataflows()
        flows = service.discoverer.catalogue

    formatted = {}
    total = 0
    for provider, provider_flows in flows.items():
        flow_list = [
            FlowInfo(flow_id=fid, description=desc)
            for fid, desc in provider_flows.items()
        ]
        formatted[provider] = flow_list
        total += len(flow_list)

    return SearchResponse(results=formatted, total_count=total, keywords=[])


@router.get("/search", response_model=SearchResponse)
async def search_flows(
    keywords: str = Query(..., description="Comma-separated keywords"),
    providers: Optional[str] = Query(
        None, description="Comma-separated providers to filter by"
    ),
    service: SDMXService = Depends(get_sdmx_service),
):
    """
    Search for flows by keywords, optionally filtered by providers.

    Examples:
        /flows/search?keywords=gdp
        /flows/search?keywords=gdp&providers=ECB,OECD
        /flows/search?keywords=gdp,inflation&providers=ECB,IMF
    """
    # Parse keywords
    keyword_list = [k.strip() for k in keywords.split(",")]

    # Parse providers if provided
    provider_list = [p.strip() for p in providers.split(",")] if providers else None

    # First, get the responses (all or filtered by providers)
    if provider_list:
        # If providers specified
        # Get responses only for those providers, then search using those responses
        _, responses = service.discoverer.list_dataflows(provider_list)
        results = service.discoverer.search_flows(keyword_list, responses)
        # Or search within all responses (from discoverer state) filtered by providers
        # results = service.discoverer.search_flows(
        #     keywords=keyword_list, providers=provider_list
        # )
    else:
        # Otherwise use all flows
        # flows, _ = service.discoverer.list_dataflows()
        results = service.discoverer.search_flows(keyword_list)

    # Format response
    formatted = {}
    total = 0
    for provider, provider_results in results.items():
        flow_list = [
            FlowInfo(flow_id=fid, description=desc)
            for fid, desc in provider_results.items()
        ]
        formatted[provider] = flow_list
        total += len(flow_list)

    return SearchResponse(results=formatted, total_count=total, keywords=keyword_list)
