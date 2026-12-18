package com.fabrichub.user;

import com.fabrichub.common.ApiException;
import com.fabrichub.security.AuthUser;
import com.fabrichub.security.CurrentUser;
import com.fabrichub.security.JwtService;
import com.fabrichub.security.Role;
import com.fabrichub.security.Roles;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record SignupRequest(
            @NotBlank(message = "Please enter your name") @Size(max = 100) String name,
            @NotBlank(message = "Please enter a valid email address") @Email(message = "Please enter a valid email address") String email,
            @NotBlank(message = "Password must be at least 6 characters")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String password) {
    }

    public record LoginRequest(
            @NotBlank(message = "Choose a role") String role,
            @NotBlank(message = "Please enter your email") String email,
            @NotBlank(message = "Please enter your password") String password) {
    }

    public record UserDto(long id, String name, String email, String role) {
    }

    public record AuthResponse(String token, UserDto user) {
    }

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    /** Naya customer account (owner account seed se banta hai). */
    @PostMapping("/signup")
    public AuthResponse signup(@Valid @RequestBody SignupRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = users.save(new User(req.name().trim(), email, encoder.encode(req.password()), Role.CUSTOMER));
        return respond(user);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        Role role;
        try {
            role = Role.valueOf(req.role().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a valid role");
        }
        User user = users.findByEmail(req.email().trim().toLowerCase(Locale.ROOT)).orElse(null);
        if (user == null || user.getRole() != role || !encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email, password or role");
        }
        return respond(user);
    }

    /** Token se current user wapas deta hai (page refresh par session check ke liye). */
    @GetMapping("/me")
    @Roles({Role.CUSTOMER, Role.SELLER})
    public UserDto me(HttpServletRequest http) {
        AuthUser u = CurrentUser.get(http);
        return new UserDto(u.id(), u.name(), u.email(), u.role().name().toLowerCase(Locale.ROOT));
    }

    private AuthResponse respond(User user) {
        UserDto dto = new UserDto(user.getId(), user.getName(), user.getEmail(), user.getRole().name().toLowerCase(Locale.ROOT));
        return new AuthResponse(jwt.create(user), dto);
    }
}
