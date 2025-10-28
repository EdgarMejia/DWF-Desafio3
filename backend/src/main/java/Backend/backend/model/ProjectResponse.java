package Backend.backend.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProjectResponse {
    private Long id;
    private String name;
    private String description;

    // 🟢 NUEVO CAMPO: Para enviar el estado al frontend
    private String status;

    public ProjectResponse(Project project) {
        this.id = project.getId();
        this.name = project.getName();
        this.description = project.getDescription();
        this.status = project.getStatus(); //  Asignar el estado
        // this.ownerUsername = project.getOwner().getUsername();
    }
}