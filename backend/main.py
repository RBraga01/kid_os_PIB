from contextlib import asynccontextmanager
from ipaddress import ip_address
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware
from database import init_db
from request_limits import LimitWriteBody
from routes.health import router as health_router
from routes.activities import router as activities_router
from routes.stats import router as stats_router
from routes.sessions import router as sessions_router
from routes.settings_route import router as settings_router
from routes.prompts import router as prompts_router
from routes.phrases import router as phrases_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Kid OS PIB API", version="0.1.0", lifespan=lifespan)
KIOSK_ORIGINS = ["http://127.0.0.1:3100", "http://localhost:3100"]


@app.middleware("http")
async def protect_local_requests(request: Request, call_next):
    if request.client is None or not ip_address(request.client.host).is_loopback:
        return JSONResponse({"detail": "Local device requests only"}, status_code=403)
    origin = request.headers.get("origin")
    if origin is not None and origin not in KIOSK_ORIGINS:
        return JSONResponse({"detail": "Untrusted browser origin"}, status_code=403)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response

app.add_middleware(LimitWriteBody, max_bytes=4096)
app.add_middleware(
    CORSMiddleware,
    allow_origins=KIOSK_ORIGINS,
    allow_methods=["GET", "PUT", "POST", "DELETE"],
    allow_headers=["*"],
)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])

app.include_router(health_router)
app.include_router(activities_router, prefix="/activities")
app.include_router(stats_router, prefix="/stats")
app.include_router(sessions_router, prefix="/sessions")
app.include_router(settings_router, prefix="/settings")
app.include_router(prompts_router, prefix="/prompts")
app.include_router(phrases_router, prefix="/phrases")
