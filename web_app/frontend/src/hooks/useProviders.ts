// src/hooks/useProviders.ts
import { useState, useEffect } from "react";
import { fetchProviders } from "../services/api";
import { ProviderListResponse } from "../types/sdmx.responses";

export interface ProviderWithLogo {
  id: string;
  name?: string;
  logo?: string;
}

interface UseProvidersReturn {
  allProviders: string[];
  activeProviders: string[];
  providersWithLogo: ProviderWithLogo[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useProviders = (): UseProvidersReturn => {
  const [allProviders, setAllProviders] = useState<string[]>([]);
  const [activeProviders, setActiveProviders] = useState<string[]>([]);
  const [providersWithLogo, setProvidersWithLogo] = useState<
    ProviderWithLogo[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Map provider IDs to display names and logo paths
  const providerMetadata: Record<string, { name: string; logo: string }> = {
    ECB: {
      name: "European Central Bank",
      logo: "/ProviderLogos/ECB.png",
    },
    OECD: {
      name: "Organisation for Economic Co-operation and Development",
      logo: "/ProviderLogos/OECD.png",
    },
    IMF: {
      name: "International Monetary Fund",
      logo: "/ProviderLogos/IMF.png",
    },
    WB: {
      name: "World Bank",
      logo: "/ProviderLogos/WB.png",
    },
    ESTAT: {
      name: "Eurostat",
      logo: "/ProviderLogos/ESTAT.png",
    },
    BIS: {
      name: "Bank for International Settlements",
      logo: "/ProviderLogos/BIS.png",
    },
    ILO: {
      name: "International Labour Organization",
      logo: "/ProviderLogos/ILO.png",
    },
    UNSD: {
      name: "United Nations Statistics Division",
      logo: "/ProviderLogos/UNSD.png",
    },
    UNESCO: {
      name: "United Nations Educational, Scientific and Cultural Organization",
      logo: "/ProviderLogos/UNESCO.png",
    },
  };

  const loadProviders = async () => {
    try {
      setLoading(true);
      setError(null);

      const data: ProviderListResponse = await fetchProviders();

      // Set the basic provider list
      setAllProviders(data.allProviders);
      setActiveProviders(data.activeProviders);

      // Create enhanced list with logo metadata
      const enhanced = data.allProviders
        .filter((id) => providerMetadata[id]) // Only keep providers that exist in metadata
        .map((id) => ({
          id,
          name: providerMetadata[id].name,
          logo: providerMetadata[id].logo,
        }));

      setProvidersWithLogo(enhanced);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to load providers");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
  }, []);

  return {
    allProviders,
    activeProviders,
    providersWithLogo,
    loading,
    error,
    refetch: loadProviders,
  };
};
