from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
from pathlib import Path
from contextlib import asynccontextmanager
from services.sdmx_client import CacheConfig
from config import get_settings
from routers import providers, flows, metadata, data
from services.sdmx_service import SDMXService

# Get settings
settings = get_settings()
level = logging.DEBUG if settings.DEBUG is True else logging.INFO

# Configure logging
logging.basicConfig(
    filename=f"{Path(__file__)}.log",
    filemode="w",
    encoding="utf-8",
    level=level,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Configure cache
cache_config = CacheConfig(
    use_cache=settings.USE_CACHE,
    backend=settings.CACHE_BACKEND,
    expire_after=settings.CACHE_EXPIRE_SECONDS,
    fast_save=settings.FAST_SAVE,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for startup and shutdown."""
    # Startup
    logger.info("Starting SdmxView API...")
    logger.info(f"Settings loaded: {settings.model_dump()}")

    # Initialize service (this will be done lazily via Depends anyway)
    app.state.sdmx_service = SDMXService(
        providers=settings.DEFAULT_PROVIDERS, cache_config=cache_config
    )

    yield

    # Shutdown
    logger.info("Shutting down SdmxView API...")


# Create FastAPI app
app = FastAPI(
    title="SdmxView API",
    description="REST API for exploring SDMX data from multiple providers",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(providers.router, prefix=settings.API_V1_PREFIX)
app.include_router(flows.router, prefix=settings.API_V1_PREFIX)
app.include_router(metadata.router, prefix=settings.API_V1_PREFIX)
app.include_router(data.router, prefix=settings.API_V1_PREFIX)


# Root endpoint
@app.get("/")
async def root():
    """API root."""
    return {
        "name": app.title,
        "version": app.version,
        "documentation": app.docs_url,
        "endpoints": {
            "providers": f"{settings.API_V1_PREFIX}/providers",
            "flows": f"{settings.API_V1_PREFIX}/flows",
            "metadata": f"{settings.API_V1_PREFIX}/metadata/{{provider}}/{{flow_id}}",
        },
    }


# Error handlers
@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    return JSONResponse(
        status_code=400, content={"detail": str(exc), "status_code": 400}
    )


@app.exception_handler(Exception)
async def general_error_handler(request, exc):
    logger.error(f"Unhandled error: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500, content={"detail": "Internal server error", "status_code": 500}
    )
