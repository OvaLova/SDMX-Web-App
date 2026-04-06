import sdmx_client as sdmx
import logging
from pathlib import Path


# Configure logging
logging.basicConfig(
    filename=f"{Path(__file__)}.log",
    filemode="w",
    encoding="utf-8",
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

logger = logging.getLogger(__name__)

# Initialize
cache_config = sdmx.CacheConfig(expire_after=60 * 60 * 12)  # 12 h cache
logger.info(f"Available providers: {sdmx.SDMXClientTeam.list_available_providers()}")
clients = ["BIS", "ECB", "ESTAT", "ILO", "IMF", "OECD", "UNSD", "WB"]
team = sdmx.SDMXClientTeam(clients, cache_config=cache_config)
logger.info(f"Active providers: {team.active_providers}")
discoverer = sdmx.DataFlowDiscoverer(team)

# Search for specific flows
search_terms = ["hunger"]
flows, responses = discoverer.list_dataflows()
filtered_flows = discoverer.search_flows(search_terms, flows)
explorer = sdmx.StructureExplorer(team, discoverer, flows, responses)
try:
    batch_metadata = explorer.get_metadata(
        providers=list(filtered_flows.keys()),
        flow_ids=filtered_flows,
        progress_callback=lambda p, f, c, t: logger.debug(
            f"Progress: {c}/{t} - {p}/{f}"
        ),
    )
    logger.info(f"\nBatch Summary:\n{batch_metadata.to_dataframe()}")

except Exception as e:
    logger.error(f"Batch metadata failed: {e}")

specific_flows = {"OECD": ["OECD.WISE.RSB:DSD_SDG@DF_SDG_G_2(2.0)"]}
specific_providers = ["OECD"]
metadata = explorer.get_metadata(flow_ids=specific_flows, providers=specific_providers)
