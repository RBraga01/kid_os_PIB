async def test_server_audio_play_endpoint_is_not_available(client):
    response = await client.post("/audio/play", json={"src": "/audio/boop_0.wav"})
    assert response.status_code == 404
