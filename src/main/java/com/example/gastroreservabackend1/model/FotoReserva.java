package com.example.gastroreservabackend1.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "fotos_reservas")
public class FotoReserva {
    @Id @Column(length = 36) private String id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reserva_id", nullable = false) private Reserva reserva;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "creado_por_usuario_id", nullable = false) private Usuario creadoPor;
    @Column(nullable = false, unique = true, length = 40) private String filename;
    @Column(name = "content_type", nullable = false, length = 20) private String contentType;
    @Column(nullable = false) private long size;
    @Column(name = "creado_en", nullable = false) private Instant creadoEn;
    protected FotoReserva() {}
    public FotoReserva(String id, Reserva reserva, Usuario actor, String filename, String contentType, long size) {
        this.id = id; this.reserva = reserva; this.creadoPor = actor; this.filename = filename;
        this.contentType = contentType; this.size = size; this.creadoEn = Instant.now();
    }
    public String getId() { return id; }
    public Reserva getReserva() { return reserva; }
    public String getFilename() { return filename; }
    public String getContentType() { return contentType; }
    public long getSize() { return size; }
    public Instant getCreadoEn() { return creadoEn; }
}
