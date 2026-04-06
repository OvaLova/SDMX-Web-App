// src/services/api.ts
import axios from "axios";
import {
  ProviderListResponse,
  SearchResponse,
  SingleMetadataResponse,
  DimensionDetail,
  MeasureDetail,
  AttributeDetail,
} from "../types/sdmx.responses";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: "/api/v1", // Uses Vite proxy to your FastAPI backend
  // timeout: 20000,
  timeout: 60000,
});

// Provider endpoint
export const fetchProviders = async (): Promise<ProviderListResponse> => {
  const response = await api.get<ProviderListResponse>("/providers");
  return response.data;
};

// Search endpoint
export const performSearch = async (
  keywords: string[],
  providers?: string[],
  signal?: AbortSignal,
): Promise<SearchResponse> => {
  const params = new URLSearchParams();
  params.set("keywords", keywords?.join(","));

  if (providers?.length) {
    params.set("providers", providers.join(","));
  }

  const response = await api.get<SearchResponse>(
    `flows/search?${params.toString()}`,
    { signal },
  );
  return response.data;
};

// All flows endpoint
export const fetchAllFlows = async (
  providers?: string[],
  signal?: AbortSignal,
): Promise<SearchResponse> => {
  const params = new URLSearchParams();

  if (providers?.length) {
    params.set("providers", providers.join(","));
  }
  const response = await api.get<SearchResponse>(
    `flows/all?${params.toString()}`,
    { signal },
  );
  return response.data;
};

// Fetch single flow metadata
export const fetchSingleMetadata = async (
  provider: string,
  flowId: string,
): Promise<SingleMetadataResponse> => {
  const response = await api.get<SingleMetadataResponse>(
    `metadata/${encodeURIComponent(provider)}/${encodeURIComponent(flowId)}`,
  );
  return response.data;
};

// Fetch batch metadata (for multiple flows)
export const fetchBatchMetadata = async (
  requests: Array<{ provider: string; flow_id: string }>,
): Promise<SingleMetadataResponse[]> => {
  const response = await api.post<SingleMetadataResponse[]>(`metadata/`, {
    requests,
  });
  return response.data;
};

export const fetchDimensionsList = async (
  provider: string,
  flowId: string,
): Promise<DimensionDetail[]> => {
  const response = await api.get<DimensionDetail[]>(
    `/metadata/${provider}/${flowId}/dimensions`,
  );
  return response.data;
};

export const fetchDimensionDetail = async (
  provider: string,
  flowId: string,
  dimensionId: string,
): Promise<DimensionDetail> => {
  const response = await api.get<DimensionDetail>(
    `/metadata/${provider}/${flowId}/dimensions/${dimensionId}`,
  );
  return response.data;
};

export const fetchAttributesList = async (
  provider: string,
  flowId: string,
): Promise<AttributeDetail[]> => {
  const response = await api.get<AttributeDetail[]>(
    `/metadata/${provider}/${flowId}/attributes`,
  );
  return response.data;
};

export const fetchAttributeDetail = async (
  provider: string,
  flowId: string,
  attributeId: string,
): Promise<AttributeDetail> => {
  const response = await api.get<AttributeDetail>(
    `/metadata/${provider}/${flowId}/attributes/${attributeId}`,
  );
  return response.data;
};

export const fetchMeasuresList = async (
  provider: string,
  flowId: string,
): Promise<MeasureDetail[]> => {
  const response = await api.get<MeasureDetail[]>(
    `/metadata/${provider}/${flowId}/measures`,
  );
  return response.data;
};

export const fetchMeasureDetail = async (
  provider: string,
  flowId: string,
  measureId: string,
): Promise<MeasureDetail> => {
  const response = await api.get<MeasureDetail>(
    `/metadata/${provider}/${flowId}/measures/${measureId}`,
  );
  return response.data;
};
