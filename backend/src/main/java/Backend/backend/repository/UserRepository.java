package Backend.backend.repository; // Paquete repository

import Backend.backend.model.User; // Importa tu Entidad User
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Método que necesita UserDetailsServiceImpl para buscar el usuario por nombre de usuario.
    Optional<User> findByUsername(String username);
}