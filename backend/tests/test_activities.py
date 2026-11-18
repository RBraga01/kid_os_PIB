import pytest


@pytest.mark.asyncio
async def test_log_activity_returns_201(client):
    resp = await client.post("/activities", json={
        "activity": "colours",
        "duration_seconds": 45,
        "completed": True,
        "abandoned": False,
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["activity"] == "colours"
    assert data["duration_seconds"] == 45
    assert data["completed"] == 1
    assert data["abandoned"] == 0
    assert "id" in data
    assert "logged_at" in data


@pytest.mark.asyncio
async def test_log_activity_defaults(client):
    resp = await client.post("/activities", json={
        "activity": "bubble-pop",
        "duration_seconds": 30,
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["completed"] == 0
    assert data["abandoned"] == 0


@pytest.mark.asyncio
async def test_log_activity_missing_required_fields(client):
    resp = await client.post("/activities", json={"activity": "colours"})
    assert resp.status_code == 422
