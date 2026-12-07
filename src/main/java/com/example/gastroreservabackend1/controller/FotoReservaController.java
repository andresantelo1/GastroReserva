package com.example.gastroreservabackend1.controller;

import com.example.gastroreservabackend1.dto.reserva.FotoReservaResponse;
import com.example.gastroreservabackend1.service.FotoReservaService;
import jakarta.validation.constraints.Positive;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.net.URI;
import java.util.*;

@RestController @Validated
@RequestMapping("/api/reservas/{reservaId}")
public class FotoReservaController {
    private final FotoReservaService servicio;
    public FotoReservaController(FotoReservaService servicio) { this.servicio = servicio; }
    @PostMapping(value = "/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FotoReservaResponse> subir(@PathVariable @Positive Long reservaId,
            @RequestPart("foto") MultipartFile foto, Authentication auth) throws IOException {
        var respuesta = servicio.subir(reservaId, auth.getName(), foto);
        return ResponseEntity.created(URI.create(respuesta.url())).body(respuesta);
    }
    @GetMapping("/fotos")
    public List<FotoReservaResponse> listar(@PathVariable @Positive Long reservaId, Authentication auth) {
        return servicio.listar(reservaId, auth.getName());
    }
    @GetMapping("/fotos/{id}")
    public ResponseEntity<byte[]> leer(@PathVariable @Positive Long reservaId, @PathVariable UUID id,
                                       Authentication auth) throws IOException {
        var contenido = servicio.leer(reservaId, id, auth.getName());
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(contenido.tipo()))
            .cacheControl(CacheControl.noStore()).header("X-Content-Type-Options", "nosniff")
            .header("Content-Disposition", "inline").body(contenido.bytes());
    }
}
