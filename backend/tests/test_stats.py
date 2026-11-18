import pytest
from datetime import datetime
import aiosqlite
import database


@pytest.mark.asyncio
async def test_stats_today_empty(client):
    resp = await client.get("/stats/today")
    assert resp.status_code == 200
    data = resp.json()
    assert data["screen_time_minutes"] == 0
    assert data["activities_completed"] == 0
    assert data["prompts_accepted"] == 0


@pytest.mark.asyncio
async def test_stats_today_counts_completed_activities(client):
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT INTO activities_log (activity, duration_seconds, completed) VALUES (?, ?, ?)",
            ("colours", 60, 1),
        )
        await db.execute(
            "INSERT INTO activities_log (activity, duration_seconds, completed) VALUES (?, ?, ?)",
            ("animals", 45, 0),  # not completed — should not count
        )
        await db.commit()

    resp = await client.get("/stats/today")
    assert resp.status_code == 200
    assert resp.json()["activities_completed"] == 1


@pytest.mark.asyncio
async def test_stats_today_screen_time(client):
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT INTO sessions (duration_seconds) VALUES (?)", (120,)
        )
        await db.execute(
            "INSERT INTO sessions (duration_seconds) VALUES (?)", (180,)
        )
        await db.commit()

    resp = await client.get("/stats/today")
    assert resp.json()["screen_time_minutes"] == 5  # (120+180)//60


@pytest.mark.asyncio
async def test_stats_today_counts_accepted_prompts(client):
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT INTO prompts_log (prompt, accepted) VALUES (?, ?)",
            ("Play outside?", 1),
        )
        await db.execute(
            "INSERT INTO prompts_log (prompt, accepted) VALUES (?, ?)",
            ("Help with chores?", 0),  # not accepted — should not count
        )
        await db.commit()

    resp = await client.get("/stats/today")
    assert resp.status_code == 200
    assert resp.json()["prompts_accepted"] == 1
