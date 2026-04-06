from fastapi import Request

def get_sdmx_service(request: Request):
    """Get SDMX service from app state."""
    return request.app.state.sdmx_service