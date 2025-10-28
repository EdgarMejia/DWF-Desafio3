package Backend.backend.model; // Paquete model

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username; // Campo usado para el login

    @Column(nullable = false)
    private String password; // Debe almacenar la contraseña ENCRIPTADA

    // Puedes agregar más campos necesarios aquí (ej: nombre, email, role, etc.)
    // private String firstName;
    // private String role;
}