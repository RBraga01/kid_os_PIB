async def test_list_phrases_returns_all_triggers(client):
    resp = await client.get("/phrases")
    assert resp.status_code == 200
    data = resp.json()
    expected_triggers = {"boop", "eye", "forehead", "mouth", "cheek", "wake", "idle_warn"}
    assert set(data.keys()) == expected_triggers


async def test_list_phrases_seed_data_present(client):
    resp = await client.get("/phrases")
    data = resp.json()
    # Seed inserts 3 phrases per trigger (21 total)
    total = sum(len(v) for v in data.values())
    assert total == 21
    assert len(data["boop"]) == 3


async def test_list_phrases_item_shape(client):
    resp = await client.get("/phrases")
    phrase = resp.json()["boop"][0]
    assert "id" in phrase
    assert "trigger" in phrase
    assert "text" in phrase
    assert "wav_file" in phrase


async def test_create_phrase_valid_trigger(client):
    resp = await client.post("/phrases", json={"trigger": "boop", "text": "Não faças isso!"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["trigger"] == "boop"
    assert data["text"] == "Não faças isso!"
    assert "id" in data
    assert "wav_file" in data
    assert "audio_generated" in data


async def test_create_phrase_appears_in_list(client):
    await client.post("/phrases", json={"trigger": "eye", "text": "Olho vivo!"})
    resp = await client.get("/phrases")
    texts = [p["text"] for p in resp.json()["eye"]]
    assert "Olho vivo!" in texts


async def test_create_phrase_invalid_trigger(client):
    resp = await client.post("/phrases", json={"trigger": "invalid", "text": "Teste"})
    assert resp.status_code == 400


async def test_create_phrase_empty_text(client):
    resp = await client.post("/phrases", json={"trigger": "boop", "text": "   "})
    assert resp.status_code == 400


async def test_update_phrase(client):
    # Create a phrase then update it
    create_resp = await client.post("/phrases", json={"trigger": "forehead", "text": "Hmm..."})
    phrase_id = create_resp.json()["id"]

    upd_resp = await client.put(f"/phrases/{phrase_id}", json={"text": "Estou a pensar muito!"})
    assert upd_resp.status_code == 200
    assert upd_resp.json()["text"] == "Estou a pensar muito!"


async def test_update_phrase_reflected_in_list(client):
    create_resp = await client.post("/phrases", json={"trigger": "wake", "text": "Olá!"})
    phrase_id = create_resp.json()["id"]

    await client.put(f"/phrases/{phrase_id}", json={"text": "Bom dia!"})

    resp = await client.get("/phrases")
    texts = [p["text"] for p in resp.json()["wake"]]
    assert "Bom dia!" in texts


async def test_update_phrase_not_found(client):
    resp = await client.put("/phrases/99999", json={"text": "Teste"})
    assert resp.status_code == 404


async def test_update_phrase_empty_text(client):
    create_resp = await client.post("/phrases", json={"trigger": "cheek", "text": "Oh!"})
    phrase_id = create_resp.json()["id"]

    resp = await client.put(f"/phrases/{phrase_id}", json={"text": "  "})
    assert resp.status_code == 400


async def test_delete_phrase(client):
    create_resp = await client.post("/phrases", json={"trigger": "mouth", "text": "Haha!"})
    phrase_id = create_resp.json()["id"]

    del_resp = await client.delete(f"/phrases/{phrase_id}")
    assert del_resp.status_code == 200
    assert del_resp.json()["success"] is True


async def test_delete_phrase_removed_from_list(client):
    create_resp = await client.post("/phrases", json={"trigger": "idle_warn", "text": "Alguém?"})
    phrase_id = create_resp.json()["id"]

    await client.delete(f"/phrases/{phrase_id}")

    resp = await client.get("/phrases")
    ids = [p["id"] for p in resp.json()["idle_warn"]]
    assert phrase_id not in ids


async def test_delete_phrase_not_found(client):
    resp = await client.delete("/phrases/99999")
    assert resp.status_code == 404
