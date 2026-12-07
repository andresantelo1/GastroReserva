ALTER TABLE clientes ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE clientes ADD CONSTRAINT ck_clientes_version CHECK (version >= 0);
