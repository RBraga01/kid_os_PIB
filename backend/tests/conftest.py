import pytest_asyncio
from httpx import AsyncClient, ASGITransport
import database
import kiosk_writes
import routes.phrases as phrases_route
import parent_access


@pytest_asyncio.fixture(autouse=True)
async def setup_test_db(tmp_path, monkeypatch):
    db_path = tmp_path / "test.db"
    monkeypatch.setattr(database, "DB_PATH", db_path)
    monkeypatch.setattr(phrases_route, "PRIVATE_AUDIO_DIR", tmp_path / "private-audio")
    monkeypatch.setattr(phrases_route, "GENERIC_AUDIO_DIR", tmp_path / "generic-audio")
    monkeypatch.delenv("KIDOS_PIPER_MODEL", raising=False)
    kiosk_writes._writes.clear()
    parent_access.revoke_session()
    await parent_access.set_local_pin("2468")


@pytest_asyncio.fixture
async def local_client():
    from main import app

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://127.0.0.1") as c:
        yield c


@pytest_asyncio.fixture
async def client(local_client):
    response = await local_client.post("/settings/verify-pin", json={"pin": "2468"})
    local_client.headers["Authorization"] = f"Bearer {response.json()['token']}"
    return local_client
