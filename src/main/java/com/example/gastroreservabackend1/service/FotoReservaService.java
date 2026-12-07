package com.example.gastroreservabackend1.service;

import com.example.gastroreservabackend1.dto.reserva.FotoReservaResponse;
import com.example.gastroreservabackend1.exception.*;
import com.example.gastroreservabackend1.model.*;
import com.example.gastroreservabackend1.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.io.*;
import java.nio.file.*;
import java.util.*;

@Service
public class FotoReservaService {
    public static final int MAX_BYTES = 4 * 1024 * 1024;
    private final FotoReservaRepository fotos;
    private final ReservaRepository reservas;
    private final ActorService actores;
    private final Path directorio;
    public FotoReservaService(FotoReservaRepository fotos, ReservaRepository reservas, ActorService actores,
                              @Value("${app.fotos.directorio:archivos-dev}") String directorio) {
        this.fotos = fotos; this.reservas = reservas; this.actores = actores;
        this.directorio = Path.of(directorio).toAbsolutePath().normalize();
    }
    @Transactional(rollbackFor = IOException.class)
    public FotoReservaResponse subir(Long reservaId, String email, MultipartFile archivo) throws IOException {
        var actor = actores.exigir(email, RolUsuario.ADMINISTRADOR, RolUsuario.HOST);
        var reserva = reservas.findById(reservaId).orElseThrow(() -> new ResourceNotFoundException("La reserva no existe"));
        if (archivo == null || archivo.isEmpty() || archivo.getSize() > MAX_BYTES)
            throw new InvalidPhotoException("Elegí una imagen JPEG o PNG de hasta 4 MiB");
        byte[] entrada;
        try (var stream = archivo.getInputStream()) { entrada = stream.readNBytes(MAX_BYTES + 1); }
        if (entrada.length > MAX_BYTES) throw new InvalidPhotoException("La imagen supera 4 MiB");
        // Se inspecciona y decodifica el contenido real, sin confiar en nombre/extensión/MIME.
        String formato;
        byte[] normalizada;
        try (var input = new MemoryCacheImageInputStream(new ByteArrayInputStream(entrada))) {
            var lectores = ImageIO.getImageReaders(input);
            if (!lectores.hasNext()) throw new InvalidPhotoException("El contenido no es una imagen JPEG o PNG válida");
            var lector = lectores.next();
            try {
                formato = lector.getFormatName().toLowerCase(Locale.ROOT);
                if (!Set.of("jpeg", "png").contains(formato)) throw new InvalidPhotoException("Sólo se admite JPEG o PNG");
                lector.setInput(input, true, true);
                int w = lector.getWidth(0), h = lector.getHeight(0);
                if (w < 1 || h < 1 || w > 8192 || h > 8192 || (long) w * h > 16_000_000)
                    throw new InvalidPhotoException("La imagen excede 16 megapíxeles o 8192 píxeles por lado");
                var imagen = lector.read(0);
                var output = new ByteArrayOutputStream();
                if (!ImageIO.write(imagen, formato, output)) throw new IOException("Codificador no disponible");
                normalizada = output.toByteArray(); // Quita metadatos EXIF y contenido añadido.
            } finally { lector.dispose(); }
        } catch (IOException e) { throw new InvalidPhotoException("La imagen está dañada o no se puede leer"); }
        if (normalizada.length == 0 || normalizada.length > MAX_BYTES)
            throw new InvalidPhotoException("La imagen procesada supera 4 MiB; elegí una más pequeña");
        String id = UUID.randomUUID().toString(), filename = id + (formato.equals("jpeg") ? ".jpg" : ".png");
        Path destino = directorio.resolve(filename);
        Files.createDirectories(directorio);
        // Sólo se crean UUID propios. No se aceptan rutas del usuario ni se reemplazan archivos.
        try (var salida = Files.newOutputStream(destino, StandardOpenOption.CREATE_NEW)) {
          TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    try { Files.deleteIfExists(destino); }
                    catch (IOException e) { org.slf4j.LoggerFactory.getLogger(FotoReservaService.class).warn("No se pudo limpiar un adjunto revertido: {}", id); }
                }
            }
          });
          salida.write(normalizada);
        }
        return dto(fotos.saveAndFlush(new FotoReserva(id, reserva, actor, filename, "image/" + formato, normalizada.length)));
    }
    @Transactional(readOnly = true)
    public List<FotoReservaResponse> listar(Long reservaId, String email) {
        actores.exigir(email, RolUsuario.ADMINISTRADOR, RolUsuario.HOST);
        if (!reservas.existsById(reservaId)) throw new ResourceNotFoundException("La reserva no existe");
        return fotos.findByReservaIdOrderByCreadoEnDesc(reservaId).stream().map(this::dto).toList();
    }
    public record Contenido(byte[] bytes, String tipo) {}
    @Transactional(readOnly = true)
    public Contenido leer(Long reservaId, UUID id, String email) throws IOException {
        actores.exigir(email, RolUsuario.ADMINISTRADOR, RolUsuario.HOST);
        var foto = fotos.findByIdAndReservaId(id.toString(), reservaId)
            .orElseThrow(() -> new ResourceNotFoundException("El adjunto no existe para esta reserva"));
        Path ruta = directorio.resolve(foto.getFilename()).normalize();
        if (!ruta.getParent().equals(directorio) || !Files.isRegularFile(ruta, LinkOption.NOFOLLOW_LINKS))
            throw new ResourceNotFoundException("El archivo del adjunto no está disponible");
        return new Contenido(Files.readAllBytes(ruta), foto.getContentType());
    }
    private FotoReservaResponse dto(FotoReserva f) {
        return new FotoReservaResponse(f.getId(), f.getReserva().getId(), f.getFilename(), f.getContentType(),
            f.getSize(), f.getCreadoEn(), "/api/reservas/" + f.getReserva().getId() + "/fotos/" + f.getId());
    }
}
