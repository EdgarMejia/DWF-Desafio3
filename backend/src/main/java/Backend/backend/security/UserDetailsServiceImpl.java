package Backend.backend.security;

import Backend.backend.model.User;
import Backend.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional; // Importación necesaria para la transacción

@Service
@Transactional // ESTA ES LA CLAVE: Asegura que la operación de JPA se complete en una transacción.
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        // 1. Busca el usuario en la base de datos
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + username));

        // 2. Mapea la Entidad User a la implementación UserDetails de Spring Security.
        //    .roles("USER") automáticamente asigna la autoridad "ROLE_USER".
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getUsername())
                .password(user.getPassword()) // Debe ser la contraseña ENCRIPTADA (BCrypt)
                .roles("USER")
                .build();
    }
}