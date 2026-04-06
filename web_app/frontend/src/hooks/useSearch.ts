// hooks/useSearch.ts
import { useState, useCallback, useRef } from "react";
import { performSearch, fetchAllFlows } from "../services/api";
import { SearchResponse, FlowInfo } from "../types/sdmx.responses";
import axios from "axios";

interface SearchOptions {
  providers?: string[];
  findAll?: boolean;
}

export const useSearch = () => {
  const [results, setResults] = useState<Record<string, FlowInfo[]>>({});
  const [totalCount, setTotalCount] = useState<number>(0);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [providers, setProviders] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const search = useCallback(
    async (searchKeywords: string[], options?: SearchOptions) => {
      // Cancel previous search/fetch
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        console.log("🛑 Cancelled previous request");
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setLoading(true);
      setError(null);

      try {
        let newResponse: SearchResponse;
        const { providers: filterProviders = [], findAll } = options || {};

        if (findAll) {
          console.log("🔍 Finding all flows...");
          newResponse = await fetchAllFlows(
            filterProviders,
            abortController.signal,
          );
        } else {
          if (!searchKeywords.length) return;
          console.log("🔍 Searching for:", searchKeywords, {
            providers: filterProviders,
          });
          newResponse = await performSearch(
            searchKeywords,
            filterProviders,
            abortController.signal,
          );
        }

        // Only update state if this is the current search
        if (abortControllerRef.current !== abortController) {
          console.log("⏸️ Ignoring result from canceled request");
          return;
        }

        setResults(newResponse.results);
        setTotalCount(newResponse.totalCount);
        setKeywords(findAll ? [] : newResponse.keywords || []);
        setProviders(Object.keys(newResponse.results));
        console.log("Total count updated to:", newResponse.totalCount);
      } catch (error) {
        // If this error is from a request that's no longer current, ignore it
        if (abortControllerRef.current !== abortController) {
          console.log("⏸️ Ignoring error from outdated request");
          return;
        }

        // Log and skip if it's a cancellation error
        if (axios.isCancel(error)) {
          console.log(
            `⏸️ ${options?.findAll ? "Find all" : "Search"} was cancelled`,
          );
          return;
        }

        // Format error message
        let errorMessage = options?.findAll
          ? "Find all failed"
          : "Search failed";
        if (axios.isAxiosError(error)) {
          if (error.response) {
            errorMessage =
              error.response.data?.detail || `Error ${error.response.status}`;
          } else if (error.request) {
            errorMessage = "No response from server";
          } else {
            errorMessage = error.message;
          }
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }

        setError(errorMessage);
      } finally {
        // Only set loading false if this is the current search/fetch
        if (abortControllerRef.current === abortController) {
          setLoading(false);
        }
      }
    },
    [],
  );

  const clearResults = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      console.log("🛑 Cleared results - cancelled pending request");
      abortControllerRef.current = null;
    }
    setResults({});
    setTotalCount(0);
    setKeywords([]);
    setProviders([]);
    setError(null);
    setLoading(false);
  }, []);

  return {
    results,
    totalCount,
    keywords,
    providers,
    loading,
    error,
    search,
    clearResults,
  };
};
