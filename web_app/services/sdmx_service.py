from typing import List, Optional


# Import custom sdmx library
from .sdmx_client import (
    SDMXClientTeam,
    DataFlowDiscoverer,
    StructureExplorer,
    CacheConfig,
    QueryConstructor,
)


class SDMXService:
    """
    SDMX Service that exposes an intuitive sdmx pipeline.

    """

    def __init__(
        self, providers: List[str], cache_config: Optional[CacheConfig] = None
    ):
        """
        Initialize the SDMX service.

        Args:
            providers: List of providers to initialize
            cache_expire_seconds: Cache expiration time
            cache_backend: Cache backend (sqlite, redis, etc.)
        """
        # Initialize client team
        self.team = SDMXClientTeam(providers, cache_config=cache_config)

        # Initialize discoverer
        self.discoverer = DataFlowDiscoverer(self.team)
        flows, flow_responses = self.discoverer.list_dataflows()

        # Initialize explorer
        self.explorer = StructureExplorer(
            self.team, self.discoverer, flows, flow_responses
        )

        self.queryer: QueryConstructor = None
