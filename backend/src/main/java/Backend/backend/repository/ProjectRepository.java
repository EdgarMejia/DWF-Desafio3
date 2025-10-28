package Backend.backend.repository;


import Backend.backend.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    // 🔑 Método clave: Buscar proyectos por el usuario dueño
    List<Project> findByOwner_Username(String username);
}