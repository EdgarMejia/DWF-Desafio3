package Backend.backend.controller;

import Backend.backend.model.Project;
import Backend.backend.model.User;
import Backend.backend.model.NewProjectRequest;
import Backend.backend.model.ProjectResponse;
import Backend.backend.repository.ProjectRepository;
import Backend.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/proyectos")
public class ProjectController {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;

    // -----------------------------------------------------------
    // 1. ENDPOINT PROTEGIDO: OBTENER PROYECTOS (/GET)
    // -----------------------------------------------------------
    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects(Authentication authentication) {

        String username = authentication.getName();

        // Filtrar SÓLO los proyectos del usuario logeado
        List<Project> userProjects = projectRepository.findByOwner_Username(username);

        // Mapear a la lista de DTOs ProjectResponse
        List<ProjectResponse> projectResponses = userProjects.stream()
                .map(ProjectResponse::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(projectResponses);
    }

    // -----------------------------------------------------------
    // 2. ENDPOINT PROTEGIDO: CREAR PROYECTO (/POST) - ACTUALIZADO
    // -----------------------------------------------------------
    @PostMapping
    public ResponseEntity<?> createProject(@RequestBody NewProjectRequest projectRequest, Authentication authentication) {

        String username = authentication.getName();

        User owner = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario autenticado no encontrado en la DB."));

        Project newProject = new Project();
        newProject.setName(projectRequest.getName());
        newProject.setDescription(projectRequest.getDescription());

        // 🔑 AGREGAR ESTADO: Asigna el estado si se envía, si no, usa el valor por defecto de la entidad ("PENDIENTE")
        if (projectRequest.getStatus() != null) {
            newProject.setStatus(projectRequest.getStatus());
        }

        // ASIGNAR LA PROPIEDAD
        newProject.setOwner(owner);

        projectRepository.save(newProject);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("{\"message\": \"Proyecto '" + newProject.getName() + "' creado y asignado a " + username + ".\"}");
    }

    // -----------------------------------------------------------
    // 3. ENDPOINT PROTEGIDO: ACTUALIZAR PROYECTO (/PUT/{id}) - ACTUALIZADO
    // -----------------------------------------------------------
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProject(@PathVariable Long id,
                                           @RequestBody NewProjectRequest projectRequest,
                                           Authentication authentication) {

        String currentUsername = authentication.getName();

        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proyecto no encontrado con ID: " + id));

        // VERIFICACIÓN DE PROPIEDAD
        if (!project.getOwner().getUsername().equals(currentUsername)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("{\"message\": \"No tienes permiso para actualizar este proyecto. Solo el dueño puede hacerlo.\"}");
        }

        // 3. Actualizar los campos
        project.setName(projectRequest.getName());
        project.setDescription(projectRequest.getDescription());

        // 🔑 ACTUALIZAR ESTADO: Si el frontend envía un nuevo estado, actualízalo
        if (projectRequest.getStatus() != null) {
            project.setStatus(projectRequest.getStatus());
        }

        projectRepository.save(project);

        return ResponseEntity.ok("{\"message\": \"Proyecto actualizado: " + project.getName() + "\"}");
    }


    // -----------------------------------------------------------
    // 4. ENDPOINT PROTEGIDO: ELIMINAR PROYECTO (/DELETE/{id})
    // -----------------------------------------------------------
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(@PathVariable Long id, Authentication authentication) {

        String currentUsername = authentication.getName();

        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proyecto no encontrado con ID: " + id));

        // VERIFICACIÓN DE PROPIEDAD
        if (!project.getOwner().getUsername().equals(currentUsername)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("{\"message\": \"No tienes permiso para eliminar este proyecto. Solo el dueño puede hacerlo.\"}");
        }

        // Eliminar
        projectRepository.delete(project);

        return ResponseEntity.ok("{\"message\": \"Proyecto con ID " + id + " eliminado con éxito.\"}");
    }
}