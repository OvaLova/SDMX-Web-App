import sdmx
from typing import Dict, List, Union, Optional, Tuple, Any
import pandas as pd
from dataclasses import dataclass, field
import logging
from enum import Enum
import requests
from sdmx.message import StructureMessage, DataMessage
from sdmx.model.v21 import (
    DataStructureDefinition,
    Component,
    DataflowDefinition,
    PrimaryMeasure,
    PrimaryMeasureRelationship,
    NoSpecifiedRelationship,
    DataSet,
    Observation,
)
from sdmx.model.internationalstring import InternationalString
from sdmx.model.common import (
    Codelist,
    Dimension,
    DataAttribute,
    Concept,
    Code,
    TimeDimension,
    DimensionRelationship,
    AttributeRelationship,
    UsageStatus,
    Representation,
    ISOConceptReference,
    SeriesKey,
    BaseObservation,
)


logger = logging.getLogger(__name__)

# Custom types for better type hints
FlowCatalogue = Dict[str, str]  # flow_id -> description


class ProviderSelection(Enum):
    """Enum for special provider selection options."""

    ALL = "all"


@dataclass
class CacheConfig:
    """Configuration for SDMX client caching."""

    use_cache: bool = True
    backend: str = "sqlite"
    fast_save: bool = True
    expire_after: int = 3600  # 1 hour default


class SDMXClientTeam:
    """Unified client for all SDMX providers assigned for a task."""

    # Get available providers from sdmx
    available_providers = list(sdmx.list_sources())

    def __init__(
        self,
        clients: Union[str, List[str]],
        cache_config: Optional[CacheConfig] = None,
    ):
        """Initialize SDMX client team.

        Args:
            clients: Single provider ID, list of provider IDs, or ProviderSelection.ALL
            cache_config: Cache configuration options
                Example: {"ECB": {"username": "user", "password": "pass"}}

        Raises:
            ValueError: If invalid providers are specified
        """
        self.cache_config = cache_config or CacheConfig()
        self.clients: Dict[str, sdmx.Client] = {}
        self.available_providers = self.__class__.available_providers

        # Convert single provider to list for consistent handling
        if isinstance(clients, str):
            if clients == ProviderSelection.ALL.value:
                client_list = self.available_providers
            else:
                client_list = [clients]
        else:
            client_list = clients

        # Validate all providers exist
        invalid_providers = [
            p for p in client_list if p not in self.available_providers
        ]
        if invalid_providers:
            raise ValueError(f"Invalid providers specified: {invalid_providers}")

        self._initialize_clients(client_list)

    def _initialize_clients(self, clients: List[str]) -> None:
        """Set up connections to each provider.

        Args:
            clients: List of provider IDs to initialize
        """
        for client_id in clients:
            try:
                # Prepare client arguments
                client_kwargs: Dict[str, Union[str, bool, int]] = {
                    "source": client_id,
                    "use_cache": self.cache_config.use_cache,
                    "backend": self.cache_config.backend,
                    "fast_save": self.cache_config.fast_save,
                    "expire_after": self.cache_config.expire_after,
                }

                self.clients[client_id] = sdmx.Client(**client_kwargs)
                logger.debug(f"Successfully initialized client for {client_id}")

            except Exception as e:
                logger.error(f"Failed to initialize client for {client_id}: {e}")
                # Continue with other clients instead of failing completely

    def get_client(self, provider_id: str) -> sdmx.Client:
        """Get SDMX client for a specific provider.

        Args:
            provider_id: The provider ID

        Returns:
            SDMX client for the provider

        Raises:
            KeyError: If provider not initialized
        """
        if provider_id not in self.clients:
            raise KeyError(f"Provider '{provider_id}' not initialized")
        return self.clients[provider_id]

    @classmethod
    def list_available_providers(cls) -> List[str]:
        """List all available SDMX providers.

        Returns:
            List of available provider IDs
        """
        return cls.available_providers

    @property
    def active_providers(self) -> List[str]:
        """Get list of successfully initialized providers.

        Returns:
            List of active provider IDs
        """
        return list(self.clients.keys())


class DataFlowDiscoverer:
    """
    Discover and explore available data flows from multiple providers.

    This class handles:
    - Listing all available data flows from all providers
    - Searching/filtering flows by keywords across providers
    - Getting detailed flow information from specific providers

    Note: This class does NOT maintain internal caches. It relies entirely on
    sdmx.Client's built-in caching for performance. Every call to list_dataflows()
    fetches fresh data, but sdmx ensures it's efficient through HTTP and message caching.
    """

    def __init__(self, provider_team: SDMXClientTeam):
        """
        Initialize with a provider team.

        Args:
            provider_team: An instance of SDMXClientTeam
        """
        self.provider_team: SDMXClientTeam = provider_team
        self.catalogue: Dict[str, FlowCatalogue] = {}
        self.responses: Dict[str, StructureMessage] = {}

    def list_dataflows(
        self,
        providers: Optional[List[str]] = None,
    ) -> Tuple[Dict[str, FlowCatalogue], Dict[str, StructureMessage]]:
        """
        Fetch catalogue of all data flows from specified providers.
        Results are cached by sdmx.Client - repeated calls are efficient.

        Args:
            providers: List of provider IDs to fetch from. If None, fetches from all active.

        Returns:
            Tuple containing:
                - Dictionary mapping provider IDs to their flow catalogues
                  {provider_id: {flow_id: description}}
                - Dictionary mapping provider IDs to raw SDMX responses
        """
        save_state = False
        if providers is None:
            save_state = True
            providers = self.provider_team.active_providers

        # Filter to only initialized providers
        providers = [p for p in providers if p in self.provider_team.clients]

        if not providers:
            logger.warning("No valid providers specified")
            return {}, {}
        else:
            logger.info(f"Fetching data flows from providers: {providers}")

        catalogue = {}
        responses = {}

        for provider in providers:
            try:
                client = self.provider_team.get_client(provider)
                response: StructureMessage = client.get(
                    resource_type="dataflow"
                )  # This is cached by sdmx! Type: sdmx.StructureMessage
                responses[provider] = response

                # Convert to dictionary format
                catalogue[provider] = self._flows_to_dict(response.dataflow)

            except requests.RequestException as e:
                logger.error(f"Failed to fetch data flows from {provider}: {e}")
                catalogue[provider] = {}
                responses[provider] = None
            except Exception as e:
                logger.error(f"Unexpected error fetching from {provider}: {e}")
                catalogue[provider] = {}
                responses[provider] = None

        if save_state is True:
            self.catalogue = catalogue
            self.responses = responses

        return (catalogue, responses)

    @staticmethod
    def _flows_to_dict(flows_data: DataflowDefinition) -> FlowCatalogue:
        """
        Convert SDMX flow data to dictionary.

        Args:
            flows_data: The dataflow object from response.dataflow

        Returns:
            Dictionary mapping flow_id to description
        """
        flows = sdmx.to_pandas(flows_data)

        # Handle different return types from to_pandas
        if isinstance(flows, pd.DataFrame):
            flows = flows.iloc[:, 0] if flows.shape[1] > 0 else pd.Series(dtype=object)

        if isinstance(flows, pd.Series):
            return flows.to_dict()

        return {}

    def search_flows(
        self,
        keywords: List[str],
        responses: Optional[Dict[str, StructureMessage]] = None,
        providers: Optional[List[str]] = None,
    ) -> Dict[str, FlowCatalogue]:
        """
        Search for data flows containing keywords in name or description.
        Optionally filter by specific providers.

        Args:
            keywords: List of keywords to search for (case-insensitive)
            responses: Dictionary of SDMX responses to search in (from list_dataflows)
            providers: Optional list of provider IDs to search in (if None, search all)

        Returns:
            Dictionary mapping provider IDs to matching flows
            {provider_id: {flow_id: description}}
        """
        source = responses if responses is not None else self.responses

        # Determine which providers to search
        if providers is None:
            target_providers = self.provider_team.active_providers
        else:
            target_providers = [p for p in providers if p in self.provider_team.clients]
            if not target_providers:
                logger.warning(f"No valid providers found in: {providers}")
                return {}

        results: Dict[str, FlowCatalogue] = {}

        # Early exit if no keywords
        if not keywords:
            logger.info("No keywords provided, returning empty results")
            return {}

        for provider, response in source.items():
            # Skip if not in target providers or response invalid
            if provider not in target_providers or not response:
                continue

            try:
                # Convert to pandas Series
                flows = sdmx.to_pandas(response.dataflow)
            except Exception as e:
                logger.warning(f"Could not convert flows for {provider}: {e}")
                continue

            # Ensure it's a Series
            if isinstance(flows, pd.DataFrame):
                flows = (
                    flows.iloc[:, 0] if flows.shape[1] > 0 else pd.Series(dtype=object)
                )

            if not isinstance(flows, pd.Series) or flows.empty:
                continue

            # Create mask for matching flows
            mask = pd.Series(False, index=flows.index)

            for keyword in keywords:
                # Search in flow_id (index) and description (values)
                mask |= flows.index.str.contains(
                    keyword, case=False, na=False, regex=False
                )
                mask |= flows.astype(str).str.contains(
                    keyword, case=False, na=False, regex=False
                )

            if mask.any():
                results[provider] = flows[mask].to_dict()

        match_count = sum(len(flows) for flows in results.values())
        logger.info(f"Found {match_count} flows matching keywords: {keywords}")
        return results

    def get_flow_details(
        self,
        provider: str,
        flow_id: str,
        catalogue: Optional[Dict[str, FlowCatalogue]] = None,
    ) -> str:
        """
        Get detailed information about a specific data flow from a provider.

        Args:
            provider: Provider ID
            flow_id: Flow ID
            catalogue: Catalogue to search in (from list_dataflows)

        Returns:
            Description of the specified flow

        Raises:
            ValueError: If provider or flow not found
        """
        # if catalogue is None:
        #     catalogue = self.catalogue

        if provider not in catalogue:
            raise ValueError(f"Provider '{provider}' not found in catalogue")

        provider_flows = catalogue[provider]

        if flow_id in provider_flows:
            return provider_flows[flow_id]

        # Try case-insensitive match
        flow_ids = {k.lower(): k for k in provider_flows.keys()}
        if flow_id.lower() in flow_ids:
            actual_flow_id = flow_ids[flow_id.lower()]
            return provider_flows[actual_flow_id]

        raise ValueError(f"Flow '{flow_id}' not found in provider '{provider}'")

    def filter_by_providers(
        self,
        providers: List[str],
        catalogue: Optional[Dict[str, FlowCatalogue]] = None,
        responses: Optional[Dict[str, StructureMessage]] = None,
    ) -> Dict[str, FlowCatalogue]:
        """
        Filter catalogue and responses to only include specified providers.

        Args:
            catalogue: Original catalogue
            responses: Original responses
            providers: List of providers to keep

        Returns:
            Filtered catalogue and responses
        """
        # if catalogue is None:
        #     catalogue = self.catalogue
        # if responses is None:
        #     responses = self.responses

        return (
            {p: catalogue[p] for p in providers if p in catalogue},
            {p: responses[p] for p in responses if p in responses},
        )


@dataclass
class FlowMetadata:
    """Container for metadata of a specific flow."""

    provider: str
    flow_id: str
    description: Optional[str]
    dsd: DataStructureDefinition
    dimensions: List[Dimension]
    attributes: List[DataAttribute]
    measures: List[PrimaryMeasure]

    def summary(self) -> Dict:
        """Convert to dictionary for API responses."""
        return {
            "provider": self.provider,
            "flowId": self.flow_id,
            "description": self.description,
            "dimensions": [getattr(attr, "id", str(attr)) for attr in self.dimensions],
            "attributes": [getattr(attr, "id", str(attr)) for attr in self.attributes],
            "measures": [getattr(meas, "id", str(meas)) for meas in self.measures],
        }


@dataclass
class BatchMetadata:
    """
    Container for metadata of multiple flows across providers.

    Structure:
    {
        provider_id: {
            flow_id: FlowMetadata
        }
    }
    """

    data: Dict[str, Dict[str, FlowMetadata]] = field(default_factory=dict)

    def __getitem__(self, key):
        """Allow direct access like batch[provider][flow]"""
        return self.data[key]

    def __contains__(self, key):
        return key in self.data

    def get(self, provider: str, flow_id: str) -> Optional[FlowMetadata]:
        """Get metadata for a specific flow."""
        return self.data.get(provider, {}).get(flow_id)

    def providers(self) -> List[str]:
        """Get list of providers in this batch."""
        return list(self.data.keys())

    def flows_for_provider(self, provider: str) -> List[str]:
        """Get list of flow IDs for a provider."""
        return list(self.data.get(provider, {}).keys())

    def __len__(self):
        """Total number of flows across all providers."""
        return sum(len(flows) for flows in self.data.values())


class StructureExplorer:
    """
    Explore the structure and metadata of data flows.

    The main method get_metadata() can fetch metadata for all flows,
    or filter by specific providers/flows.
    """

    def __init__(
        self,
        provider_team: SDMXClientTeam,
        discoverer: DataFlowDiscoverer,
        flows: Optional[Dict[str, FlowCatalogue]] = None,
        flow_responses: Optional[Dict[str, StructureMessage]] = None,
    ):
        """
        Initialize with provider team, flows to explore, and flow responses.

        Args:
            provider_team: An instance of SDMXClientTeam
            flows: Dictionary mapping provider IDs to their flow catalogues
            flow_responses: Dictionary mapping provider IDs to their dataflow responses

        Raises:
            ValueError: If flows or flow_responses are empty, or if providers mismatch
        """
        if flows is None:
            flows = discoverer.catalogue

        if flow_responses is None:
            flow_responses = discoverer.responses

        if not flows:
            raise ValueError("flows dictionary cannot be empty")

        if not flow_responses:
            raise ValueError("flow_responses dictionary cannot be empty")

        # Validate that all providers in flows have responses
        missing_responses = [p for p in flows.keys() if p not in flow_responses]
        if missing_responses:
            raise ValueError(
                f"Missing flow_responses for providers: {missing_responses}"
            )

        self.provider_team = provider_team
        self.discoverer = discoverer
        self.flows = flows
        self.flow_responses = flow_responses
        self.metadata: BatchMetadata = BatchMetadata()

        logger.info(
            f"Initialized StructureExplorer for {len(flows)} providers "
            f"with {sum(len(f) for f in flows.values())} flows"
        )

    def _to_str(self, value: InternationalString) -> Optional[str]:
        """Convert to string, handling InternationalString."""
        if value is None:
            return None
        return value.localized_default()

    def _fetch_single_metadata(
        self, provider: str, flow_id: str, flow_response: StructureMessage
    ) -> FlowMetadata:
        """
        Internal method to fetch metadata for a single flow.
        """
        try:
            # Fetch detailed structure
            client: sdmx.Client = self.provider_team.get_client(provider)
            resource: DataflowDefinition = flow_response.dataflow[flow_id]
            resource_id = resource.id
            # Might differ
            # print(resource.id)  # SEEA_AEA_A
            # print(flow_id)  # ESTAT:SEEA_AEA_A(1.4)
            msg: StructureMessage = client.get(
                resource_type="dataflow",
                resource_id=resource.id,  # Does not work with flow_id (ex: ESTAT:SEEA_AEA_A(1.4))
                # resource=resource,  # Object to retrieve. If given, resource_type and resource_id are ignored.
            )

            # Get the flow from the new message
            if resource_id in msg.dataflow:
                flow: DataflowDefinition = msg.dataflow[resource_id]
                description: str = self._to_str(flow.description)
            else:
                raise ValueError(f"Flow '{resource_id}' not found in dataflow")

            dsd: DataStructureDefinition = flow.structure

            # Parse components
            dimensions: List = dsd.dimensions.components
            attributes: List = dsd.attributes.components
            measures: List = dsd.measures.components

            return FlowMetadata(
                provider=provider,
                flow_id=resource_id,
                description=description,
                dsd=dsd,
                dimensions=dimensions,
                attributes=attributes,
                measures=measures,
            )

        except Exception as e:
            logger.error(f"Failed to fetch metadata for {provider}/{flow_id}: {e}")
            raise

    def get_metadata(
        self,
        providers: Optional[List[str]] = None,
        flow_ids: Optional[Dict[str, List[str]]] = None,
        progress_callback: Optional[callable] = None,
    ) -> BatchMetadata:
        """
        Get metadata for flows, with flexible filtering options.

        This unified method replaces get_metadata(), get_metadata_for_provider(),
        and get_flow_metadata(). It can fetch:
        - All flows from all providers (default)
        - All flows from specific providers (using providers parameter)
        - Specific flows from specific providers (using flow_ids parameter)

        Args:
            providers: Optional list of provider IDs to include. If None, all providers.
            flow_ids: Optional dict mapping provider IDs to lists of flow IDs to include.
                     If None, all flows for selected providers.
            progress_callback: Optional callback function(provider, flow_id, current, total)
                              for tracking progress

        Returns:
            BatchMetadata object containing all requested flow metadata

        Examples:
            # Get all flows from all providers
            all_metadata = explorer.get_metadata()

            # Get all flows from ECB and OECD
            ecb_oecd_metadata = explorer.get_metadata(providers=["ECB", "OECD"])

            # Get specific flows from specific providers
            specific_flows = explorer.get_metadata(
                flow_ids={
                    "ECB": ["EXR", "BOP"],
                    "OECD": ["MEI"]
                }
            )

            # Combine both filters
            filtered = explorer.get_metadata(
                providers=["ECB", "IMF"],
                flow_ids={"ECB": ["EXR"]}
            )
        """
        save = False
        if providers is None and flow_ids is None:
            save = True

        # Determine which providers to process
        if providers is None:
            providers_to_process = list(self.flows.keys())
        else:
            providers_to_process = [p for p in providers if p in self.flows]
            missing = [p for p in providers if p not in self.flows]
            if missing:
                logger.warning(f"Providers not found in flows: {missing}")

        if not providers_to_process:
            logger.warning("No valid providers to process")
            return BatchMetadata()

        # Calculate total flows for progress tracking
        total_flows = 0
        flow_counts = {}
        for provider in providers_to_process:
            if flow_ids and provider in flow_ids:
                # Use specified flow IDs
                count = len(
                    [f for f in flow_ids[provider] if f in self.flows[provider]]
                )
                flow_counts[provider] = count
                total_flows += count
            else:
                # Use all flows for this provider
                count = len(self.flows[provider])
                flow_counts[provider] = count
                total_flows += count

        logger.info(
            f"Fetching metadata for {total_flows} flows from {len(providers_to_process)} providers"
        )

        result = BatchMetadata(data={})
        current = 0

        for provider in providers_to_process:
            result.data[provider] = {}
            flow_response = self.flow_responses[provider]

            # Determine which flow IDs to process for this provider
            if flow_ids and provider in flow_ids:
                flows_to_process = [
                    f for f in flow_ids[provider] if f in self.flows[provider]
                ]
                skipped = [
                    f for f in flow_ids[provider] if f not in self.flows[provider]
                ]
                if skipped:
                    logger.warning(
                        f"Skipping unknown flow IDs for {provider}: {skipped}"
                    )
            else:
                flows_to_process = list(self.flows[provider].keys())

            for flow_id in flows_to_process:
                current += 1

                if progress_callback:
                    progress_callback(provider, flow_id, current, total_flows)

                try:
                    metadata = self._fetch_single_metadata(
                        provider, flow_id, flow_response
                    )
                    result.data[provider][flow_id] = metadata

                except Exception as e:
                    logger.error(
                        f"Failed to get metadata for {provider}/{flow_id}: {e}"
                    )
                    # Continue with other flows instead of failing completely

        logger.info(f"Successfully retrieved metadata for {len(result)} flows")
        if save is True:
            self.metadata = result
        return result

    def get_flow_metadata(self, provider: str, flow_id: str) -> FlowMetadata:
        """
        Convenience method to get metadata for a single flow.

        Args:
            provider: Provider ID
            flow_id: Flow ID

        Returns:
            FlowMetadata for the specified flow

        Raises:
            ValueError: If provider or flow not found
        """
        if provider not in self.flows:
            raise ValueError(f"Provider '{provider}' not found in flows")

        if flow_id not in self.flows[provider]:
            raise ValueError(f"Flow '{flow_id}' not found for provider '{provider}'")

        # Use get_metadata with filters to fetch just this one flow
        batch = self.get_metadata(providers=[provider], flow_ids={provider: [flow_id]})

        metadata = batch.get(provider, flow_id)
        if metadata is None:
            raise ValueError(f"Failed to retrieve metadata for {provider}/{flow_id}")

        return metadata

    def get_dimension_detail(
        self,
        dimension_id: str,
        metadata: Optional[FlowMetadata] = None,
        provider: Optional[str] = None,
        flow_id: Optional[str] = None,
    ) -> Dict:
        """Get detailed information about a dimension."""
        if metadata is None:
            metadata = self.get_flow_metadata(provider, flow_id)

        # Find the dimension
        dim: Union[Dimension, TimeDimension] = None
        for d in metadata.dimensions:
            if d.id == dimension_id:
                dim = d
                break

        if not dim:
            raise ValueError(f"Dimension '{dimension_id}' not found")

        # Get codelist if available
        codelist: Codelist = None
        if dim.local_representation and dim.local_representation.enumerated:
            # print(type(dim.local_representation.enumerated))
            codelist: Codelist = dim.local_representation.enumerated
        elif dim.local_representation and dim.local_representation.non_enumerated:
            # print(type(dim.local_representation.non_enumerated))
            ...

        # Get concept details
        concept_identity: Concept = getattr(dim, "concept_identity")
        concept_role: Concept | None = (
            getattr(dim, "concept_role") if hasattr(dim, "concept_role") else None
        )

        return {
            "id": dim.id,
            "codelist": self.get_codelist_detail(codelist),
            "concept_identity": self.get_concept_detail(concept_identity),
            "concept_role": self.get_concept_detail(concept_role),
        }

    def get_attribute_detail(
        self,
        attribute_id: str,
        metadata: Optional[FlowMetadata] = None,
        provider: Optional[str] = None,
        flow_id: Optional[str] = None,
    ) -> Dict:
        """Get detailed information about an attribute."""
        if metadata is None:
            metadata = self.get_flow_metadata(provider, flow_id)

        # Find the attribute
        attr: DataAttribute = None
        for a in metadata.attributes:
            if a.id == attribute_id:
                attr = a
                break

        if not attr:
            raise ValueError(f"Attribute '{attribute_id}' not found")

        # Get codelist if available
        codelist: Codelist = None
        if attr.local_representation and attr.local_representation.enumerated:
            codelist: Codelist = attr.local_representation.enumerated

        concept_identity: Concept = getattr(attr, "concept_identity")
        concept_role: Concept = getattr(attr, "concept_role")
        related_to: AttributeRelationship = getattr(attr, "related_to")
        usage_status: UsageStatus = getattr(attr, "usage_status")
        # print(related_to, usage_status)
        return {
            "id": attr.id,
            "codelist": self.get_codelist_detail(codelist),
            "concept_identity": self.get_concept_detail(concept_identity),
            "concept_role": self.get_concept_detail(concept_role),
            # "related_to": ...
            # "usage_status": ...
        }

    def get_measure_detail(
        self,
        measure_id: str,
        metadata: Optional[FlowMetadata] = None,
        provider: Optional[str] = None,
        flow_id: Optional[str] = None,
    ) -> Dict:
        """Get detailed information about a measure."""
        if metadata is None:
            metadata = self.get_flow_metadata(provider, flow_id)

        # Find the measure
        meas: PrimaryMeasure = None
        for m in metadata.measures:
            if m.id == measure_id:
                meas = m
                break

        if not meas:
            raise ValueError(f"Measure '{measure_id}' not found")

        # Get codelist if available
        codelist: Codelist = None
        if meas.local_representation and meas.local_representation.enumerated:
            codelist: Codelist = meas.local_representation.enumerated

        concept_identity: Concept = getattr(meas, "concept_identity")
        return {
            "id": meas.id,
            "codelist": self.get_codelist_detail(codelist),
            "concept_identity": self.get_concept_detail(concept_identity),
        }

    def get_concept_detail(self, concept: Concept) -> Dict:
        """
        Get detailed information about a concept.

        Args:
            concept: The Concept object to extract details from

        Returns:
            Dictionary with concept details including:
            - id, name, description
            - core_representation (global codelist info)
            - iso_concept (ISO standard reference if available)
        """
        if concept is None:
            return None

        result = {
            "id": concept.id,
            "name": self._to_str(getattr(concept, "name", concept.id)),
            "description": self._to_str(getattr(concept, "description", None)),
        }

        # Add core_representation (concept level: What values COULD be used globally)
        if hasattr(concept, "core_representation") and concept.core_representation:
            core_rep = concept.core_representation
            if core_rep.enumerated:
                result["core_representation"] = {
                    "codelist_id": core_rep.enumerated.id,
                    "codelist_name": self._to_str(
                        getattr(core_rep.enumerated, "name", core_rep.enumerated.id)
                    ),
                }

        # Add ISO concept reference (ISO references are rare, if the provider explicitly links to an ISO standard)
        if hasattr(concept, "iso_concept") and concept.iso_concept:
            iso = concept.iso_concept
            result["iso_concept"] = {
                "agency": iso.agency,
                "id": iso.id,
                "version": getattr(iso, "version", None),
            }

        # Add parent/child hierarchy
        if hasattr(concept, "parent") and concept.parent:
            result["parent"] = {
                "id": concept.parent.id,
                "name": self._to_str(
                    getattr(concept.parent, "name", concept.parent.id)
                ),
            }

        if hasattr(concept, "child") and concept.child:
            result["child"] = [
                {
                    "id": child.id,
                    "name": self._to_str(getattr(child, "name", child.id)),
                }
                for child in concept.child
            ]

        return result

    def get_codelist_detail(self, codelist: Codelist) -> Dict:
        """
        Get detailed information about a codelist.

        Args:
            codelist: The Codelist object to extract details from

        Returns:
            Dictionary with codelist details including:
            - id, name, description
            - codes (list of code details)
        """
        if codelist is None:
            return None

        codes = []
        for code in codelist.items.values():
            if isinstance(code, Code):
                codes.append(
                    {
                        "id": code.id,
                        "name": self._to_str(getattr(code, "name", code.id)),
                    }
                )

        result = {
            "id": codelist.id,
            "name": self._to_str(getattr(codelist, "name", codelist.id)),
            "description": self._to_str(getattr(codelist, "description", None)),
            "codes": codes,
        }

        # Add agency if available
        if hasattr(codelist, "agency") and codelist.agency:
            result["agency"] = codelist.agency

        # Add version if available
        if hasattr(codelist, "version") and codelist.version:
            result["version"] = codelist.version

        return result


class QueryConstructor:
    """
    Construct and execute SDMX data queries.

    Handles building the key string and parameters for SDMX data requests,
    and executes the query using the provided client.

    Example:
        # Create query constructor with DSD
        qc = QueryConstructor(
            provider="ECB",
            flow_id="EXR",
            dsd=metadata.dsd,
            team=team,
        )

        # Execute query
        data = qc.query(
            keys={
                "FREQ": ["A"],
                "CURRENCY": ["USD", "GBP"],
                "REF_AREA": ["EUR"]
            },
            params={
                "startPeriod": "2020",
                "endPeriod": "2024"
            })
    """

    def __init__(
        self,
        provider: str,
        flow_id: str,
        metadata: FlowMetadata,
        team: SDMXClientTeam,
    ):
        """
        Initialize a query constructor for a specific flow.

        Args:
            provider: Provider ID (e.g., "ECB", "OECD")
            flow_id: Dataflow ID (e.g., "EXR", "BOP")
            dsd: DataStructureDefinition for this flow
            team: SDMXClientTeam instance
        """
        dsd: DataStructureDefinition = metadata.dsd
        self.dsd = dsd
        self.flow_id = flow_id

        # Get the client
        self.client = team.get_client(provider)

    def query(
        self,
        key: Optional[Dict[str, List[str]]] = None,
        params: Optional[Dict[str, str]] = None,
        preview: Optional[bool] = False,
    ) -> List:
        """Execute a data query."""
        if preview is False:
            message: DataMessage = self.client.get(
                resource_type="data",
                resource_id=self.flow_id,
                dsd=self.dsd,
                key=key,
                params=params,
            )
            results: List = []
            datasets: List[DataSet] = message.data
            for dataset in datasets:
                dataseries_list = []
                for observations in dataset.series.values():
                    df = sdmx.to_pandas(observations)
                    dataseries_list.append(to_serializable(df))
                results.append(dataseries_list)

            return results

        else:
            series_keys: List[SeriesKey] = self.client.preview_data(
                flow_id=self.flow_id, key=key
            )
        results = []
        for series_key in series_keys:
            results.append(
                {dim_id: kv.value for dim_id, kv in series_key.values.items()}
            )

        return results


def to_serializable(df: Union[pd.DataFrame, pd.Series]) -> List[Dict]:
    """Convert DataFrame or Series to list of dictionaries."""
    if isinstance(df, pd.Series):
        # Convert Series to DataFrame with index as columns
        df = df.reset_index()
        # Rename the last column to 'value'
        df.columns = list(df.columns[:-1]) + ["value"]
    elif isinstance(df, pd.DataFrame):
        df = df.reset_index()

    return df.to_dict(orient="records")
