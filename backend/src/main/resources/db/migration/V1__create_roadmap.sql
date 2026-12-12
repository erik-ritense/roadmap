-- One shared roadmap, stored as a single JSON document.
-- 'version' is bumped on every save; a save based on an older version is rejected (optimistic locking).
CREATE TABLE roadmap (
    id         SMALLINT    PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- exactly one row
    items      JSONB       NOT NULL DEFAULT '[]',
    version    INTEGER     NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO roadmap (id) VALUES (1);
