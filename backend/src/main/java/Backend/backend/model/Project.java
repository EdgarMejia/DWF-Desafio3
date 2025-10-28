package Backend.backend.model;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "projects")
@Getter
@Setter
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;

    // 🔑 Relaciona el Proyecto con un Usuario (el dueño)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User owner;

    //  NUEVO CAMPO: Estado del Proyecto
    // Se inicializa en "PENDIENTE" por defecto si no se especifica otro valor
    private String status = "PENDIENTE";
}