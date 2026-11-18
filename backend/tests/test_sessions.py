import pytest


@pytest.mark.asyncio
async def test_log_session_returns_201(client):
    resp = await client.post("/sessions", json={"duration_seconds": 300})
    assert resp.status_code == 201
    assert resp.json()["success"] is True


@pytest.mark.asyncio
async def test_log_session_missing_field(client):
    resp = await client.post("/sessions", json={})
    assert resp.status_code == 422
