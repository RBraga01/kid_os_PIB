import os
from pathlib import Path

import aiosqlite

DB_PATH = Path(__file__).parent / "kidos.db"

CREATE_TABLES = """
CREATE TABLE IF NOT EXISTS phrases (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    trigger    TEXT    NOT NULL,
    text       TEXT    NOT NULL,
    wav_file   TEXT    NOT NULL,
    created_at TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS activities_log (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    activity         TEXT    NOT NULL,
    duration_seconds INTEGER,
    completed        INTEGER DEFAULT 0,
    abandoned        INTEGER DEFAULT 0,
    logged_at        TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS prompts_log (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    prompt    TEXT    NOT NULL,
    accepted  INTEGER,
    logged_at TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    duration_seconds INTEGER NOT NULL,
    ended_at         TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pin_attempts (
    attempted_at REAL NOT NULL
);
"""

SEED_PHRASES = [
    ('boop',      'Ai!',                   'boop_0.wav'),
    ('boop',      'Para com isso!',        'boop_1.wav'),
    ('boop',      'Fizeste-me rir!',       'boop_2.wav'),
    ('eye',       'Estou a ver-te!',       'eye_0.wav'),
    ('eye',       'Olá!',                  'eye_1.wav'),
    ('eye',       'Viste alguma coisa?',   'eye_2.wav'),
    ('forehead',  'Estou a pensar...',     'forehead_0.wav'),
    ('forehead',  'Hmm...',               'forehead_1.wav'),
    ('forehead',  'Boa ideia!',            'forehead_2.wav'),
    ('mouth',     'Haha!',                 'mouth_0.wav'),
    ('mouth',     'Isso é engraçado!',     'mouth_1.wav'),
    ('mouth',     'Estou a rir!',          'mouth_2.wav'),
    ('cheek',     'Estou com vergonha!',   'cheek_0.wav'),
    ('cheek',     'Uau...',               'cheek_1.wav'),
    ('cheek',     'Oh!',                   'cheek_2.wav'),
    ('wake',      'Estou aqui!',           'wake_0.wav'),
    ('wake',      'Olá de novo!',          'wake_1.wav'),
    ('wake',      'Acordei!',              'wake_2.wav'),
    ('idle_warn', 'Estou com sono...',     'idle_warn_0.wav'),
    ('idle_warn', 'Alguém aí?',            'idle_warn_1.wav'),
    ('idle_warn', 'Vou dormir...',         'idle_warn_2.wav'),
]


async def init_db() -> None:
    # Owner-only permissions for newly created databases on Raspberry Pi OS.
    fd = os.open(DB_PATH, os.O_CREAT | os.O_WRONLY, 0o600)
    os.close(fd)
    async with aiosqlite.connect(DB_PATH) as db:
        await db.executescript(CREATE_TABLES)
        cursor = await db.execute('SELECT COUNT(*) FROM phrases')
        if (await cursor.fetchone())[0] == 0:
            await db.executemany(
                'INSERT INTO phrases (trigger, text, wav_file) VALUES (?, ?, ?)',
                SEED_PHRASES,
            )
        await db.commit()
