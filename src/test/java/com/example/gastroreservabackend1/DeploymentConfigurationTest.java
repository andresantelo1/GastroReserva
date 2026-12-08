package com.example.gastroreservabackend1;

import java.io.IOException;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.BindException;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.SystemEnvironmentPropertySource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mock.env.MockEnvironment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DeploymentConfigurationTest {

    @Test
    void preservesDefaultLocalPort() throws IOException {
        assertThat(port(Map.of())).isEqualTo(8080);
    }

    @Test
    void usesRenderPortWhenProvided() throws IOException {
        assertThat(port(Map.of("PORT", "10000"))).isEqualTo(10000);
    }

    @Test
    void preservesExplicitSpringPortForExistingLocalSetups() throws IOException {
        assertThat(port(Map.of("SERVER_PORT", "18082"))).isEqualTo(18082);
    }

    @Test
    void explicitSpringEnvironmentSettingRetainsItsPrecedence() throws IOException {
        assertThat(port(Map.of("SERVER_PORT", "18082", "PORT", "10000")))
                .isEqualTo(18082);
    }

    @Test
    void rejectsNonNumericPortInsteadOfSilentlyUsingDefault() {
        assertThatThrownBy(() -> port(Map.of("PORT", "invalid")))
                .isInstanceOf(BindException.class);
    }

    private int port(Map<String, Object> variables) throws IOException {
        // Cargar el YAML real, no application.yaml de test; sin BD ni secretos.
        var environment = new MockEnvironment();
        environment.getPropertySources().addFirst(
                new SystemEnvironmentPropertySource("deploymentTest", variables));
        var yaml = new YamlPropertySourceLoader().load("application",
                new FileSystemResource("src/main/resources/application.yaml"));
        yaml.forEach(environment.getPropertySources()::addLast);
        return Binder.get(environment).bind("server.port", Integer.class).get();
    }
}
