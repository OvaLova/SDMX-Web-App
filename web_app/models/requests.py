from pydantic import BaseModel, Field
from typing import List, Optional, Dict


class SearchRequest(BaseModel):
    """Search request model."""

    keywords: List[str] = Field(..., min_items=1)
    providers: Optional[List[str]] = None
    case_sensitive: bool = False


class FlowsRequest(BaseModel):
    """Request for flows."""

    providers: Optional[List[str]] = None


class SingleMetadataRequest(BaseModel):
    """Request for a single flow metadata."""

    provider: str = Field(..., description="Provider ID")
    flow_id: str = Field(..., description="Flow ID")


class BatchMetadataRequest(BaseModel):
    """Request for multiple flows metadata."""

    requests: List[SingleMetadataRequest] = Field(
        ..., min_items=1, description="List of metadata requests"
    )


class DataQueryRequest(BaseModel):
    """Request model for data queries."""

    key: Optional[Dict[str, List[str]]] = Field(default_factory=dict)
    params: Optional[Dict[str, str]] = Field(default_factory=dict)
    preview: Optional[bool] = Field(default=False)
