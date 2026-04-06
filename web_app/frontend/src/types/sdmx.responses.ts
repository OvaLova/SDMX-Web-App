// Provider types
export interface ProviderListResponse {
  allProviders: string[]; // Array of provider IDs like ["ECB", "OECD", "IMF"]
  activeProviders: string[];
}

// Flow types
export interface FlowInfo {
  flowId: string;
  description?: string;
}

export interface SearchResponse {
  results: { [provider: string]: FlowInfo[] }; // or Record<string, FlowInfo[]>;
  totalCount: number;
  keywords: string[];
}

// Metadata types
export interface SingleMetadataResponse {
  provider: string;
  flowId: string;
  description?: string;
  dimensions: string[];
  attributes: string[];
  measures: string[];
}

export interface CodelistValue {
  id: string;
  name?: string;
}

export interface CodelistInfo {
  id: string;
  name: string;
  description?: string;
  codes: CodelistValue[];
}

export interface ConceptInfo {
  id?: string;
  name?: string;
  description?: string;
}

export interface DimensionDetail {
  id: string;
  codelist?: CodelistInfo;
  conceptIdentity?: ConceptInfo;
  conceptRole?: ConceptInfo;
}

export interface AttributeDetail {
  id: string;
  codelist?: CodelistInfo;
  conceptIdentity?: ConceptInfo;
  conceptRole?: ConceptInfo;
}

export interface MeasureDetail {
  id: string;
  codelist?: CodelistInfo;
  conceptIdentity?: ConceptInfo;
}

// Errors type
export interface ErrorResponse {
  detail: string;
  statusCode: number;
  timestamp: string;
}
