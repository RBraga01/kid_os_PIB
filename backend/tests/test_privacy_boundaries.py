import pytest
from httpx import ASGITransport, AsyncClient
import database
import kiosk_writes
import parent_access
import routes.phrases as phrases_route


@pytest.mark.parametrize("path", ["/stats/today", "/phrases", "/phrases/1/audio"])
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
    await database.init_db()
    parent_access.revoke_session()
    assert (await local_client.post("/settings/verify-pin", json={"pin": "2468"})).status_code == 429


async def test_custom_audio_is_private_and_a_failed_regeneration_removes_old_audio(client, monkeypatch):
    wav = b'RIFF' + bytes(96)

    def render_sample(_text, path):
        path.write_bytes(wav)
        return True

    monkeypatch.setattr(phrases_route, '_render_wav', render_sample)
    response = await client.post('/phrases', json={'trigger': 'boop', 'text': 'Synthetic sample'})
    phrase = response.json()
    assert phrase['audio_generated']
    path = f'/phrases/{phrase["id"]}/audio'
    assert (await client.get(path, headers={'Authorization': ''})).status_code == 401
    assert {'wav_file': phrase['wav_file']} not in (await client.get('/phrases/playback')).json()['boop']
    response = await client.get(path)
    assert response.content == wav
    assert response.headers['Cache-Control'] == 'no-store'

    monkeypatch.setattr(phrases_route, '_render_wav', lambda *_: False)
    updated = await client.put(f'/phrases/{phrase["id"]}', json={'text': 'Replacement'})
    assert not updated.json()['audio_generated']
    assert (await client.get(path)).status_code == 404


@pytest.mark.parametrize('path, payload', [
    ('/activities', {'activity': 'other', 'duration_seconds': 40}),
    ('/activities', {'activity': 'animals', 'duration_seconds': 3601}),
    ('/sessions', {'duration_seconds': -1}),
    ('/sessions', {'duration_seconds': 86401}),
    ('/prompts', {'prompt_id': 8, 'accepted': True}),
    ('/prompts', {'prompt': 'Unregistered prompt', 'accepted': True}),
])
async def test_kiosk_logging_rejects_unknown_ids_and_invalid_durations(local_client, path, payload):
    assert (await local_client.post(path, json=payload)).status_code == 422


async def test_write_body_limit_applies_to_streamed_data(local_client):
    async def chunks():
        for _ in range(5):
            yield b' ' * 1024

    response = await local_client.post('/sessions', content=chunks())
    assert response.status_code == 413


async def test_kiosk_routes_share_a_write_limit(local_client, monkeypatch):
    monkeypatch.setattr(kiosk_writes, 'MAX_WRITES_PER_MINUTE', 1)
    assert (await local_client.post('/sessions', json={'duration_seconds': 60})).status_code == 201
    assert (await local_client.post('/prompts', json={'prompt_id': 0, 'accepted': True})).status_code == 429


async def test_clear_history_requires_parent_and_frees_a_full_history(client, monkeypatch):
    monkeypatch.setattr(kiosk_writes, 'MAX_HISTORY_ROWS', 1)
    assert (await client.post('/activities', json={'activity': 'counting', 'duration_seconds': 30})).status_code == 201
    assert (await client.post('/prompts', json={'prompt_id': 0, 'accepted': True})).status_code == 201
    assert (await client.post('/sessions', json={'duration_seconds': 120})).status_code == 201
    assert (await client.post('/sessions', json={'duration_seconds': 120})).status_code == 409
    assert (await client.delete('/stats/history', headers={'Authorization': ''})).status_code == 401
    assert (await client.delete('/stats/history')).status_code == 204
    assert set((await client.get('/stats/today')).json().values()) == {0}
    assert (await client.post('/sessions', json={'duration_seconds': 120})).status_code == 201
    assert (await client.get('/phrases')).json()['boop']
