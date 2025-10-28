// backend/src/main/java/Backend.backend.controller/AuthController.java

package Backend.backend.controller;

import Backend.backend.model.User;
import Backend.backend.model.LoginRequest;
import Backend.backend.model.RegisterRequest;
import Backend.backend.repository.UserRepository;
import Backend.backend.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;


    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // -----------------------------------------------------------
    // 1. ENDPOINT PÚBLICO: INICIO DE SESIÓN (/login)
    // -----------------------------------------------------------
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            // 1. Intenta autenticar
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );

            // 2. Si es exitoso, genera el token JWT
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            final String jwt = jwtUtil.generateToken(userDetails.getUsername());

            // 3. Devuelve el token
            Map<String, String> response = new HashMap<>();
            response.put("token", jwt);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            // Autenticación falla (401 Unauthorized)
            return ResponseEntity.status(401).body("{\"message\": \"Credenciales inválidas o expiradas\"}");
        }
    }

    // -----------------------------------------------------------
    // 2.  NUEVO ENDPOINT PÚBLICO: REGISTRO (/register)
    // -----------------------------------------------------------
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest registerRequest) {

        // 1. Verificar si el usuario ya existe
        if (userRepository.findByUsername(registerRequest.getUsername()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("{\"message\": \"El usuario ya existe.\"}");
        }

        // 2. Crear la entidad User
        User newUser = new User();
        newUser.setUsername(registerRequest.getUsername());

        // 3.  CIFRAR LA CONTRASEÑA y guardarla
        newUser.setPassword(passwordEncoder.encode(registerRequest.getPassword()));

        // 4. Guardar en la base de datos
        userRepository.save(newUser);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("{\"message\": \"Usuario registrado con éxito. Puede iniciar sesión.\"}");
    }
}