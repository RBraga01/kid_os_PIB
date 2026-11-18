import pytest


@pytest.mark.asyncio
async def test_log_prompt_accepted(client):
    resp = await client.post("/prompts", json={
        "prompt_id": 0,
        "accepted": True,
    })
    assert resp.status_code == 201
    assert resp.json()["success"] is True


@pytest.mark.asyncio
async def test_log_prompt_dismissed(client):
    resp = await client.post("/prompts", json={
        "prompt_id": 7,
        "accepted": False,
    })
    assert resp.status_code == 201
    assert resp.json()["success"] is True


@pytest.mark.asyncio
async def test_log_prompt_missing_fields(client):
    resp = await client.post("/prompts", json={"prompt_id": 1})
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_log_prompt_appears_in_stats(client):
    await client.post("/prompts", json={"prompt_id": 1, "accepted": True})
    await client.post("/prompts", json={"prompt_id": 2, "accepted": False})
    stats_resp = await client.get("/stats/today")
    assert stats_resp.json()["prompts_accepted"] == 1
