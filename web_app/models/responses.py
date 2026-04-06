from pydantic import BaseModel, Field, field_validator
from typing import List, Dict, Optional, Any
from datetime import datetime
from humps import camelize


# Provider related
class ProviderListResponse(BaseModel):
    """Response model for provider list."""

    all_providers: List[str] = Field(..., alias="allProviders")
    active_providers: List[str] = Field(..., alias="activeProviders")

    class Config:
        alias_generator = camelize
        populate_by_name = True


# Flow related
class FlowInfo(BaseModel):
    """Information about a single flow."""

    flow_id: str = Field(..., alias="flowId")
    description: Optional[str] = None

    class Config:
        alias_generator = camelize
        populate_by_name = True


class SearchResponse(BaseModel):
    """Response model for search results."""

    results: Dict[str, List[FlowInfo]]
    total_count: int = Field(..., alias="totalCount")
    keywords: List[str]

    class Config:
        alias_generator = camelize
        populate_by_name = True


# Metadata related
class SingleMetadataResponse(BaseModel):
    """Response model for single flow metadata."""

    provider: str
    flow_id: str = Field(..., alias="flowId")
    description: Optional[str]
    dimensions: List[str]
    attributes: List[str]
    measures: List[str]

    @field_validator("dimensions", "attributes", "measures", mode="before")
    @classmethod
    def convert_to_str(cls, v):
        """Convert any value to string."""
        if isinstance(v, list):
            return [str(item) for item in v]
        return str(v) if v is not None else ""

    class Config:
        alias_generator = camelize
        populate_by_name = True


class CodelistValue(BaseModel):
    """A single value in a codelist."""

    id: str
    name: Optional[str] = None


class CodelistInfo(BaseModel):
    id: str
    name: str
    description: Optional[str]
    codes: List[CodelistValue]


class ConceptInfo(BaseModel):
    """Information about a concept (identity or role)."""

    id: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None


class DimensionDetail(BaseModel):
    """Detailed information about a dimension."""

    id: str
    codelist: Optional[CodelistInfo] = None
    concept_identity: Optional[ConceptInfo] = None
    concept_role: Optional[ConceptInfo] = None

    class Config:
        alias_generator = camelize
        populate_by_name = True


class AttributeDetail(BaseModel):
    """Detailed information about an attribute."""

    id: str
    codelist: Optional[CodelistInfo] = None
    concept_identity: Optional[ConceptInfo] = None
    concept_role: Optional[ConceptInfo] = None

    class Config:
        alias_generator = camelize
        populate_by_name = True


class MeasureDetail(BaseModel):
    id: str
    codelist: Optional[CodelistInfo] = None
    concept_identity: Optional[ConceptInfo] = None

    class Config:
        alias_generator = camelize
        populate_by_name = True


# Data related
class DataQueryResponse(BaseModel):
    """Response model for data queries."""

    data: Any
    flow_id: str
    provider: str


# Errors related
class ErrorResponse(BaseModel):
    """Error response model."""

    detail: str
    status_code: int = Field(..., alias="statusCode")
    timestamp: datetime = Field(default_factory=datetime.now)

    class Config:
        alias_generator = camelize
        populate_by_name = True
