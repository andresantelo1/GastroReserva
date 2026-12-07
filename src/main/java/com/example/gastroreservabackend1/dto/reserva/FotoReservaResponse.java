package com.example.gastroreservabackend1.dto.reserva;
import java.time.Instant;
public record FotoReservaResponse(String id, Long reservaId, String filename, String contentType,
                                  long size, Instant creadoEn, String url) {}
