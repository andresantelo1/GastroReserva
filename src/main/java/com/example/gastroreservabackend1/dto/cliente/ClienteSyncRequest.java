package com.example.gastroreservabackend1.dto.cliente;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** La sincronización exige la versión descargada; el PUT online previo sigue compatible. */
public record ClienteSyncRequest(
        @NotBlank @Size(max = 120) String nombre,
        @NotBlank @Email @Size(max = 255) String email,
        @Size(max = 30) String telefono,
        @NotNull Boolean activo,
        @NotNull @PositiveOrZero Long version
) {
    public ClienteUpdateRequest datos() {
        return new ClienteUpdateRequest(nombre, email, telefono, activo);
    }
}
