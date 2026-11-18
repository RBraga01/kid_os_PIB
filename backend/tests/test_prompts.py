import pytest


@pytest.mark.asyncio
async def test_log_prompt_accepted(client):
    resp = await client.post("/prompts", json={
        "prompt": "Vai buscar algo azul!",
        "accepted": True,
    })
    assert resp.status_code == 201
    assert resp.json()["success"] is True


@pytest.mark.asyncio
async def test_log_prompt_dismissed(client):
    resp = await client.post("/prompts", json={
        "prompt": "Vamos desenhar?",
        "accepted": False,
    })
    assert resp.status_code == 201
    assert resp.json()["success"] is True


@pytest.mark.asyncio
async def test_log_prompt_missing_fields(client):
    resp = await client.post("/prompts", json={"prompt": "test"})
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_log_prompt_appears_in_stats(client):
    await client.post("/prompts", json={"prompt": "Test", "accepted": True})
    await client.post("/prompts", json={"prompt": "Test2", "accepted": False})
    stats_resp = await client.get("/stats/today")
    assert stats_resp.json()["prompts_accepted"] == 1
