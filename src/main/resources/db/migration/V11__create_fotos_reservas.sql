CREATE TABLE fotos_reservas (
    id VARCHAR(36) PRIMARY KEY,
    reserva_id BIGINT NOT NULL REFERENCES reservas(id),
    creado_por_usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
    filename VARCHAR(40) NOT NULL UNIQUE,
    content_type VARCHAR(20) NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png')),
    size BIGINT NOT NULL CHECK (size > 0 AND size <= 4194304),
    creado_en TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_fotos_reserva ON fotos_reservas(reserva_id, creado_en);
