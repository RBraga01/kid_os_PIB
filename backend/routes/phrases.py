import asyncio
import os
import subprocess
from tempfile import TemporaryDirectory
from pathlib import Path

import aiosqlite
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

import database
from parent_access import require_parent

router = APIRouter()

PRIVATE_AUDIO_DIR = Path(__file__).resolve().parents[1] / 'private_audio'
GENERIC_AUDIO_DIR = Path(__file__).resolve().parents[2] / 'frontend' / 'public' / 'generic-audio'
PARENT_ONLY = [Depends(require_parent)]
_mutations = asyncio.Lock()


VALID_TRIGGERS = {'boop', 'eye', 'forehead', 'mouth', 'cheek', 'wake', 'idle_warn'}


class PhraseCreate(BaseModel):
    trigger: str
    text: str = Field(max_length=250)


class PhraseUpdate(BaseModel):
    text: str = Field(max_length=250)


def _render_wav(text: str, rendered: Path) -> bool:
    model = os.environ.get('KIDOS_PIPER_MODEL')
    if not model or not Path(model).is_file():
        return False
    try:
        subprocess.run(
            ['piper', '--model', model, '--output-file', str(rendered)],
            input=(text + '\n').encode('utf-8'), stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, timeout=30, check=True,
        )
        return rendered.is_file() and rendered.stat().st_size > 44
    except (OSError, subprocess.SubprocessError):
        return False


async def _generate_wav(text: str, wav_path: Path) -> bool:
    try:
        PRIVATE_AUDIO_DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
        with TemporaryDirectory(prefix='.render-', dir=PRIVATE_AUDIO_DIR) as directory:
            rendered = Path(directory) / 'phrase.wav'
            if await asyncio.to_thread(_render_wav, text, rendered):
                rendered.chmod(0o600)
                rendered.replace(wav_path)
                return True
    except OSError:
        return False
    return False


def _private_file(phrase_id: int) -> Path:
    return PRIVATE_AUDIO_DIR / f'{phrase_id}.wav'


def _row_to_dict(row) -> dict:
    return {'id': row[0], 'trigger': row[1], 'text': row[2], 'wav_file': row[3]}


async def _phrase_rows():
    async with aiosqlite.connect(database.DB_PATH) as db:
        cursor = await db.execute(
            'SELECT id, trigger, text, wav_file FROM phrases ORDER BY id'
        )
        return await cursor.fetchall()


@router.get('/playback')
async def list_playback_files():
    result: dict[str, list] = {trigger: [] for trigger in VALID_TRIGGERS}
    for trigger, _, wav_file in database.SEED_PHRASES:
        result[trigger].append({'wav_file': wav_file})
    return result


@router.get('', dependencies=PARENT_ONLY)
async def list_phrases():
    result: dict[str, list] = {trigger: [] for trigger in VALID_TRIGGERS}
    for row in await _phrase_rows():
        if row[1] in result:
            result[row[1]].append(_row_to_dict(row))
    return result


@router.get('/{phrase_id}/audio', dependencies=PARENT_ONLY)
async def phrase_audio(phrase_id: int):
    async with aiosqlite.connect(database.DB_PATH) as db:
        async with db.execute(
            'SELECT trigger, text, wav_file FROM phrases WHERE id = ?', (phrase_id,)
        ) as cursor:
            row = await cursor.fetchone()
    if row:
        path = _private_file(phrase_id)
        if path.is_file():
            return FileResponse(path, media_type='audio/wav')
        if row in database.SEED_PHRASES:
            path = GENERIC_AUDIO_DIR / row[2]
            if path.is_file():
                return FileResponse(path, media_type='audio/wav')
    raise HTTPException(404, 'Audio unavailable')


@router.post('', dependencies=PARENT_ONLY)
async def create_phrase(body: PhraseCreate):
    if body.trigger not in VALID_TRIGGERS:
        raise HTTPException(400, 'Invalid trigger')
    text = body.text.strip()
    if not text:
        raise HTTPException(400, 'Text is empty')

    async with _mutations, aiosqlite.connect(database.DB_PATH) as db:
        cursor = await db.execute(
            'INSERT INTO phrases (trigger, text, wav_file) VALUES (?, ?, ?)',
            (body.trigger, text, '__pending__'),
        )
        phrase_id = cursor.lastrowid
        wav_name = f'{body.trigger}_custom_{phrase_id}.wav'
        await db.execute('UPDATE phrases SET wav_file = ? WHERE id = ?', (wav_name, phrase_id))
        await db.commit()
        generated = await _generate_wav(text, _private_file(phrase_id))

    return {
        'id': phrase_id,
        'trigger': body.trigger,
        'text': text,
        'wav_file': wav_name,
        'audio_generated': generated,
    }


@router.put('/{phrase_id}', dependencies=PARENT_ONLY)
async def update_phrase(phrase_id: int, body: PhraseUpdate):
    text = body.text.strip()
    if not text:
        raise HTTPException(400, 'Text is empty')

    async with _mutations, aiosqlite.connect(database.DB_PATH) as db:
        wav_path = _private_file(phrase_id)
        wav_name = f'custom_{phrase_id}.wav'
        cursor = await db.execute(
            'UPDATE phrases SET text = ?, wav_file = ? WHERE id = ?', (text, wav_name, phrase_id)
        )
        if not cursor.rowcount:
            raise HTTPException(404, 'Phrase not found')
        wav_path.unlink(missing_ok=True)
        await db.commit()
        generated = await _generate_wav(text, wav_path)
    return {'id': phrase_id, 'text': text, 'wav_file': wav_name, 'audio_generated': generated}


@router.delete('/{phrase_id}', dependencies=PARENT_ONLY)
async def delete_phrase(phrase_id: int):
    async with _mutations, aiosqlite.connect(database.DB_PATH) as db:
        cursor = await db.execute('DELETE FROM phrases WHERE id = ?', (phrase_id,))
        if not cursor.rowcount:
            raise HTTPException(404, 'Phrase not found')
        _private_file(phrase_id).unlink(missing_ok=True)
        await db.commit()

    return {'success': True}
