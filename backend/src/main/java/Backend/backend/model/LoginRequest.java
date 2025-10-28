package Backend.backend.model;

import lombok.Getter;
import lombok.Setter;

// Asegúrate de tener Lombok en tu pom.xml si usas @Getter/@Setter
@Getter
@Setter
public class LoginRequest {
    private String username;
    private String password;
}