package com.example.gastroreservabackend1.repository;
import com.example.gastroreservabackend1.model.FotoReserva;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface FotoReservaRepository extends JpaRepository<FotoReserva, String> {
    List<FotoReserva> findByReservaIdOrderByCreadoEnDesc(Long reservaId);
    Optional<FotoReserva> findByIdAndReservaId(String id, Long reservaId);
}
