import pytest


@pytest.mark.asyncio
async def test_verify_correct_pin(client):
    resp = await client.post("/settings/verify-pin", json={"pin": "2468"})
    assert resp.status_code == 200
    assert resp.json()["success"] is True


@pytest.mark.asyncio
async def test_verify_wrong_pin(client):
    resp = await client.post("/settings/verify-pin", json={"pin": "0000"})
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_change_pin(client):
    resp = await client.put("/settings/pin", json={"current_pin": "2468", "new_pin": "5678"})
    assert resp.status_code == 200

    # New PIN works
    resp2 = await client.post("/settings/verify-pin", json={"pin": "5678"})
    assert resp2.status_code == 200

    # Old PIN rejected
    resp3 = await client.post("/settings/verify-pin", json={"pin": "2468"})
    assert resp3.status_code == 401


@pytest.mark.asyncio
async def test_change_pin_wrong_current(client):
    resp = await client.put("/settings/pin", json={"current_pin": "9999", "new_pin": "1111"})
    assert resp.status_code == 401
