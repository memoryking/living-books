ALTER TABLE videos ADD COLUMN ingestion_key TEXT;
CREATE UNIQUE INDEX videos_ingestion_key ON videos(ingestion_key);
