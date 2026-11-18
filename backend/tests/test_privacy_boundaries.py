import pytest
from httpx import ASGITransport, AsyncClient


@pytest.mark.parametrize("path", ["/stats/today", "/phrases"])
async def test_parent_data_requires_session(local_client, path):
    assert (await local_client.get(path)).status_code == 401


async def test_only_filenames_available_to_kiosk(local_client):
    response = await local_client.get("/phrases/playback")
    assert response.status_code == 200
    assert response.json()["boop"][0] == {"wav_file": "boop_0.wav"}


@pytest.mark.parametrize("path", ["/system/update", "/system/reboot", "/profile", "/settings/pin-force"])
async def test_private_installation_routes_are_absent(client, path):
    assert (await client.post(path)).status_code == 404


async def test_foreign_browser_origins_and_hosts_are_rejected(local_client):
    assert (await local_client.get("/health", headers={"Origin": "https://example.test"})).status_code == 403
    assert (await local_client.get("/health", headers={"Host": "example.test"})).status_code == 400
    local = await local_client.get("/health", headers={"Origin": "http://127.0.0.1:3100"})
    assert local.status_code == 200
    assert local.headers["Cache-Control"] == "no-store"


async def test_api_rejects_non_loopback_clients():
    from main import app

    transport = ASGITransport(app=app, client=("192.0.2.10", 12345))
    async with AsyncClient(transport=transport, base_url="http://127.0.0.1") as client:
        assert (await client.get("/health")).status_code == 403


async def test_lock_revokes_parent_session(client):
    assert (await client.get("/stats/today")).status_code == 200
    assert (await client.post("/settings/lock")).status_code == 200
    assert (await client.get("/stats/today")).status_code == 401


async def test_repeated_pin_attempts_are_throttled(local_client):
    for _ in range(5):
        assert (await local_client.post("/settings/verify-pin", json={"pin": "0000"})).status_code == 401
    assert (await local_client.post("/settings/verify-pin", json={"pin": "2468"})).status_code == 429
