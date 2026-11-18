import pytest
import parent_access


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
    assert (await client.get('/stats/today')).status_code == 401
    headers = {'Authorization': f'Bearer {resp.json()["token"]}'}
    assert (await client.get('/stats/today', headers=headers)).status_code == 200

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


async def test_terminal_recovery_invalidates_a_session_even_if_process_keeps_it(client, monkeypatch):
    assert (await client.get('/stats/today')).status_code == 200
    # The terminal command writes to SQLite but cannot touch the API's memory.
    with monkeypatch.context() as reset:
        reset.setattr(parent_access, 'revoke_session', lambda: None)
        await parent_access.set_local_pin('2468')
    assert (await client.get('/stats/today')).status_code == 401
    assert (await client.post('/settings/verify-pin', json={'pin': '2468'})).status_code == 200


async def test_expired_session_is_rejected(client, monkeypatch):
    assert (await client.get('/stats/today')).status_code == 200
    token, _, generation = parent_access._session
    monkeypatch.setattr(parent_access, '_session', (token, 0, generation))
    assert (await client.get('/stats/today')).status_code == 401
