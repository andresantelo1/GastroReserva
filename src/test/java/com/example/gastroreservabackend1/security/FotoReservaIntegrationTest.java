package com.example.gastroreservabackend1.security;

import com.example.gastroreservabackend1.dto.auth.LoginRequest;
import com.example.gastroreservabackend1.dto.cliente.ClienteCreateRequest;
import com.example.gastroreservabackend1.dto.mesa.MesaCreateRequest;
import com.example.gastroreservabackend1.dto.reserva.ReservaOperativaCreateRequest;
import com.example.gastroreservabackend1.dto.turno.TurnoCreateRequest;
import com.example.gastroreservabackend1.dto.usuario.UsuarioCreateRequest;
import com.example.gastroreservabackend1.dto.zona.ZonaCreateRequest;
import com.example.gastroreservabackend1.model.RolUsuario;
import com.example.gastroreservabackend1.repository.FotoReservaRepository;
import com.example.gastroreservabackend1.service.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.*;
import java.time.*;
import java.util.*;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @Transactional
class FotoReservaIntegrationTest {
    @TempDir static Path directorio;
    @DynamicPropertySource static void config(DynamicPropertyRegistry r) { r.add("app.fotos.directorio", () -> directorio.toString()); }
    @Autowired MockMvc mvc;
    @Autowired UsuarioService usuarios;
    @Autowired AuthService auth;
    @Autowired ClienteService clientes;
    @Autowired ZonaService zonas;
    @Autowired MesaService mesas;
    @Autowired TurnoService turnos;
    @Autowired ReservaService reservas;
    @Autowired FotoReservaService fotos;
    @Autowired FotoReservaRepository repo;
    Long reservaId;
    String email, bearer;
    String token(RolUsuario rol) {
        String mail = UUID.randomUUID() + "@example.test";
        usuarios.crear(new UsuarioCreateRequest("Fotos QA", mail, "Clave-solo-pruebas-123", rol));
        return "Bearer " + auth.login(new LoginRequest(mail, "Clave-solo-pruebas-123")).accessToken();
    }
    @BeforeEach void escenario() {
        email = UUID.randomUUID() + "@example.test";
        usuarios.crear(new UsuarioCreateRequest("Fotos QA", email, "Clave-solo-pruebas-123", RolUsuario.HOST));
        bearer = "Bearer " + auth.login(new LoginRequest(email, "Clave-solo-pruebas-123")).accessToken();
        var cliente = clientes.crear(new ClienteCreateRequest("Cliente fotos QA", UUID.randomUUID()+"@example.test", null));
        var zona = zonas.crear(new ZonaCreateRequest("Zona fotos " + UUID.randomUUID(), null));
        var mesa = mesas.crear(new MesaCreateRequest(9901, 4, zona.id()));
        var turno = turnos.crear(new TurnoCreateRequest("Fotos QA " + UUID.randomUUID(), LocalTime.NOON, LocalTime.of(15,0), 20));
        reservaId = reservas.crearOperativa(email, new ReservaOperativaCreateRequest(cliente.id(), LocalDate.of(2035,1,15), turno.id(), mesa.id(), 2, "Prueba")).id();
    }
    byte[] imagen(String formato) throws Exception {
        var out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(20, 20, BufferedImage.TYPE_INT_RGB), formato, out);
        return out.toByteArray();
    }
    MockMultipartFile archivo(byte[] bytes) { return new MockMultipartFile("foto", "../../no-usar.png", "image/png", bytes); }
    @org.springframework.test.context.transaction.AfterTransaction
    void rollbackNoDejaArchivosDelTest() throws Exception {
        try (var paths = Files.list(directorio)) { assertThat(paths.count()).isZero(); }
    }
    @Test void subePngYJpegConUuidRecuperableSinCambiarReserva() throws Exception {
        var anterior = reservas.buscarPorId(reservaId);
        var eventos = reservas.listarHistorial(reservaId);
        for (String formato : List.of("png", "jpeg")) {
            mvc.perform(multipart("/api/reservas/{id}/foto", reservaId).file(archivo(imagen(formato))).header("Authorization", bearer))
                .andExpect(status().isCreated()).andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.reservaId").value(reservaId)).andExpect(jsonPath("$.contentType").value("image/"+formato));
        }
        var lista = fotos.listar(reservaId, email);
        assertThat(lista).hasSize(2);
        assertThat(lista.get(0).filename()).doesNotContain("no-usar", "..");
        assertThat(Files.readAllBytes(directorio.resolve(lista.get(0).filename()))).isNotEmpty();
        mvc.perform(get(lista.get(0).url()).header("Authorization",bearer)).andExpect(status().isOk())
            .andExpect(header().string("Cache-Control", "no-store")).andExpect(header().string("X-Content-Type-Options","nosniff"));
        mvc.perform(get("/api/reservas/{id}/fotos",reservaId).header("Authorization",bearer)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
        assertThat(reservas.buscarPorId(reservaId)).isEqualTo(anterior);
        assertThat(reservas.listarHistorial(reservaId)).isEqualTo(eventos);
    }
    @Test void rechazaTextoDisfrazadoVacioYMayorAlLimite() throws Exception {
        for (byte[] bytes : List.of(new byte[0], "no es foto".getBytes(), new byte[FotoReservaService.MAX_BYTES+1]))
            mvc.perform(multipart("/api/reservas/{id}/foto",reservaId).file(archivo(bytes)).header("Authorization",bearer))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_PHOTO"));
        assertThat(repo.findByReservaIdOrderByCreadoEnDesc(reservaId)).isEmpty();
    }
    @Test void rechazaGifAunqueDeclarePng() throws Exception {
        mvc.perform(multipart("/api/reservas/{id}/foto",reservaId).file(archivo(imagen("gif"))).header("Authorization",bearer)).andExpect(status().isBadRequest());
    }
    @Test void exigeParteFoto() throws Exception {
        mvc.perform(multipart("/api/reservas/{id}/foto",reservaId).header("Authorization",bearer)).andExpect(status().isBadRequest());
    }
    @Test void noAsociaArchivoAReservaInexistente() throws Exception {
        mvc.perform(multipart("/api/reservas/{id}/foto",Long.MAX_VALUE).file(archivo(imagen("png"))).header("Authorization",bearer)).andExpect(status().isNotFound());
        mvc.perform(get("/api/reservas/{id}/fotos",Long.MAX_VALUE).header("Authorization",bearer)).andExpect(status().isNotFound());
    }
    @Test void exigeLoginEnCargaListaYLectura() throws Exception {
        mvc.perform(multipart("/api/reservas/{id}/foto",reservaId).file(archivo(imagen("png")))).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/reservas/{id}/fotos",reservaId)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/reservas/{id}/fotos/{foto}",reservaId,UUID.randomUUID())).andExpect(status().isUnauthorized());
    }
    @Test void clienteYMeseroNoAccedenYAdministradorSi() throws Exception {
        for (var rol : List.of(RolUsuario.CLIENTE, RolUsuario.MESERO)) {
            String acceso=token(rol);
            mvc.perform(multipart("/api/reservas/{id}/foto",reservaId).file(archivo(imagen("png"))).header("Authorization",acceso)).andExpect(status().isForbidden());
            mvc.perform(get("/api/reservas/{id}/fotos",reservaId).header("Authorization",acceso)).andExpect(status().isForbidden());
            mvc.perform(get("/api/reservas/{id}/fotos/{foto}",reservaId,UUID.randomUUID()).header("Authorization",acceso)).andExpect(status().isForbidden());
        }
        mvc.perform(multipart("/api/reservas/{id}/foto",reservaId).file(archivo(imagen("png"))).header("Authorization",token(RolUsuario.ADMINISTRADOR))).andExpect(status().isCreated());
    }
    @Test void lecturaExigeIdDeAdjuntoYReservaCorrespondiente() throws Exception {
        var f = fotos.subir(reservaId,email,archivo(imagen("png")));
        mvc.perform(get("/api/reservas/{id}/fotos/{foto}",Long.MAX_VALUE,f.id()).header("Authorization",bearer)).andExpect(status().isNotFound());
        mvc.perform(get("/api/reservas/{id}/fotos/{foto}",reservaId,"no-uuid").header("Authorization",bearer)).andExpect(status().isBadRequest());
        mvc.perform(get("/api/reservas/{id}/fotos/{foto}",reservaId,UUID.randomUUID()).header("Authorization",bearer)).andExpect(status().isNotFound());
    }
    @Test void descartaMetadatosYBytesAjenosAlDecodificar() throws Exception {
        byte[] original = imagen("png"), texto = "CONTENIDO-AJENO".getBytes();
        byte[] alterada = Arrays.copyOf(original, original.length + texto.length);
        System.arraycopy(texto,0,alterada,original.length,texto.length);
        var f=fotos.subir(reservaId,email,archivo(alterada));
        assertThat(Files.readAllBytes(directorio.resolve(f.filename()))).isEqualTo(original);
    }
}
