CREATE TABLE IF NOT EXISTS videos (
 id TEXT PRIMARY KEY,
 title TEXT NOT NULL,
 asset_id TEXT NOT NULL,
 book_id TEXT NOT NULL DEFAULT '',
 summary TEXT NOT NULL DEFAULT '',
 transcript TEXT NOT NULL DEFAULT '',
 captions_url TEXT NOT NULL DEFAULT '',
 thumbnail_url TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL CHECK(status IN ('draft','review','ready','archived')),
 version INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
