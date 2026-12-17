CREATE TABLE IF NOT EXISTS action_jobs (
 ticket TEXT PRIMARY KEY, revision TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL, bundle TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS releases (
 ticket TEXT PRIMARY KEY, revision TEXT NOT NULL REFERENCES revisions(rev), slug TEXT NOT NULL,
 actor TEXT NOT NULL, started INTEGER NOT NULL, state TEXT NOT NULL, run TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS active_release ON releases(slug) WHERE state IN ('queued','running');
CREATE UNIQUE INDEX IF NOT EXISTS one_success ON releases(revision) WHERE state='published';
CREATE INDEX IF NOT EXISTS release_history ON releases(slug,started);
CREATE TABLE IF NOT EXISTS editorial_modes (
 id INTEGER PRIMARY KEY, mode TEXT NOT NULL, actor TEXT NOT NULL, changed INTEGER NOT NULL
);
