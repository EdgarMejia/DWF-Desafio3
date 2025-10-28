package Backend.backend.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NewProjectRequest {
    private String name;
    private String description;
    // 🟢 NUEVO CAMPO: Para enviar el estado al backend
    private String status;
}