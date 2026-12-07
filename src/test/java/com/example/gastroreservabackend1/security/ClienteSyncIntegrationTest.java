package com.example.gastroreservabackend1.security;

import com.example.gastroreservabackend1.dto.auth.LoginRequest;
import com.example.gastroreservabackend1.dto.cliente.ClienteCreateRequest;
import com.example.gastroreservabackend1.dto.cliente.ClienteResponse;
import com.example.gastroreservabackend1.dto.cliente.ClienteUpdateRequest;
import com.example.gastroreservabackend1.dto.usuario.UsuarioCreateRequest;
import com.example.gastroreservabackend1.model.RolUsuario;
import com.example.gastroreservabackend1.repository.ClienteRepository;
import com.example.gastroreservabackend1.service.AuthService;
import com.example.gastroreservabackend1.service.ClienteService;
import com.example.gastroreservabackend1.service.UsuarioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ClienteSyncIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ClienteService clientes;
    @Autowired ClienteRepository repository;
    @Autowired UsuarioService usuarios;
    @Autowired AuthService auth;
    private ClienteResponse crear() {
        return clientes.crear(new ClienteCreateRequest("Original", UUID.randomUUID()+"@example.test", "70000000"));
    }
    private String token(RolUsuario rol) {
        String email=UUID.randomUUID()+"@example.test";
        usuarios.crear(new UsuarioCreateRequest("Prueba", email, "Prueba-temporal-123", rol));
        return "Bearer "+auth.login(new LoginRequest(email,"Prueba-temporal-123")).accessToken();
    }
    private String body(ClienteResponse c, String version) {
        return "{\"nombre\":\"Actualizado\",\"email\":\""+c.email()+"\",\"telefono\":\"71234567\",\"activo\":true,\"version\":"+version+"}";
    }
    @Test void confirmaVersionYRechazaEdicionObsoleta() throws Exception {
        var c=crear(); String bearer=token(RolUsuario.HOST);
        assertThat(c.version()).isZero();
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",bearer)
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.version").value(1)).andExpect(jsonPath("$.nombre").value("Actualizado"));
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",bearer)
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0")))
            .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("CONCURRENT_MODIFICATION"));
        assertThat(clientes.buscarPorId(c.id()).version()).isEqualTo(1L);
    }
    @Test void requiereVersionYDatosValidos() throws Exception {
        var c=crear(); String bearer=token(RolUsuario.ADMINISTRADOR);
        for (String v : new String[]{"null","-1"}) mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",bearer)
            .contentType(MediaType.APPLICATION_JSON).content(body(c,v)))
            .andExpect(status().isBadRequest());
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",bearer)
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0").replace("Actualizado","")))
            .andExpect(status().isBadRequest());
        assertThat(clientes.buscarPorId(c.id()).nombre()).isEqualTo("Original");
    }
    @Test void exigeAutenticacionYRolesOperativos() throws Exception {
        var c=crear();
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).contentType(MediaType.APPLICATION_JSON).content(body(c,"0"))).andExpect(status().isUnauthorized());
        for (var rol : new RolUsuario[]{RolUsuario.CLIENTE,RolUsuario.MESERO}) {
            mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",token(rol))
                .contentType(MediaType.APPLICATION_JSON).content(body(c,"0"))).andExpect(status().isForbidden());
        }
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",token(RolUsuario.ADMINISTRADOR))
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0"))).andExpect(status().isOk());
    }
    @Test void cambioOnlineYBajaInvalidanCopiaAnterior() throws Exception {
        var c=crear();
        var editado=clientes.actualizar(c.id(),new ClienteUpdateRequest("Desde web",c.email(),null,true));
        assertThat(editado.version()).isEqualTo(1L);
        clientes.desactivar(c.id()); repository.flush();
        assertThat(clientes.buscarPorId(c.id()).version()).isEqualTo(2L);
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",token(RolUsuario.HOST))
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0"))).andExpect(status().isConflict());
        assertThat(clientes.buscarPorId(c.id()).activo()).isFalse();
    }
    @Test void conservaUnicidadDeCorreo() throws Exception {
        var c=crear(); var otro=crear();
        mvc.perform(put("/api/clientes/{id}/sincronizar",c.id()).header("Authorization",token(RolUsuario.HOST))
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0").replace(c.email(),otro.email())))
            .andExpect(status().isConflict());
        assertThat(clientes.buscarPorId(c.id()).email()).isEqualTo(c.email());
    }
    @Test void clienteInexistenteNoSeCreaPorSincronizacion() throws Exception {
        var c=crear();
        mvc.perform(put("/api/clientes/{id}/sincronizar",Long.MAX_VALUE).header("Authorization",token(RolUsuario.HOST))
            .contentType(MediaType.APPLICATION_JSON).content(body(c,"0"))).andExpect(status().isNotFound());
    }
}
