package com.nevk.auth;

import com.nevk.security.JwtService;
import com.nevk.user.User;
import com.nevk.user.UserDto;
import com.nevk.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Аккаунт с таким адресом электронной почты уже существует");
        }
        User user = users.save(new User(email, passwordEncoder.encode(request.password()),
                request.firstName().trim(), request.lastName().trim()));
        return new AuthResponse(jwtService.issue(user.getId()), UserDto.from(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        User user = users.findByEmailIgnoreCase(request.email().trim())
                .filter(candidate -> passwordEncoder.matches(request.password(), candidate.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Неверная почта или пароль"));
        return new AuthResponse(jwtService.issue(user.getId()), UserDto.from(user));
    }

    public record RegisterRequest(
            @NotBlank(message = "Укажите адрес электронной почты")
            @Size(max = 254, message = "Адрес электронной почты слишком длинный")
            @Email(message = "Укажите корректный адрес электронной почты") String email,
            @NotBlank(message = "Введите пароль")
            @Size(min = 8, max = 72, message = "Пароль должен содержать от 8 до 72 символов") String password,
            @NotBlank(message = "Укажите имя") @Size(max = 80, message = "Имя не должно превышать 80 символов") String firstName,
            @NotBlank(message = "Укажите фамилию") @Size(max = 80, message = "Фамилия не должна превышать 80 символов") String lastName) {
    }

    public record LoginRequest(
            @NotBlank(message = "Укажите адрес электронной почты")
            @Email(message = "Укажите корректный адрес электронной почты") String email,
            @NotBlank(message = "Введите пароль") String password) {
    }

    public record AuthResponse(String token, UserDto user) {
    }
}
