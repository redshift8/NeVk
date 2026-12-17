package com.nevk.user;

import com.nevk.common.UploadService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class UserService {
    private final UserRepository users;
    private final UploadService uploads;

    public UserService(UserRepository users, UploadService uploads) {
        this.users = users;
        this.uploads = uploads;
    }

    @Transactional(readOnly = true)
    public User find(long id) {
        return users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
    }

    @Transactional(readOnly = true)
    public UserDto get(long id) {
        return UserDto.from(find(id));
    }

    @Transactional(readOnly = true)
    public List<UserDto> search(String query, long viewerId) {
        String normalized = query == null ? "" : query.trim();
        if (normalized.isBlank()) return List.of();
        return users.search(normalized, viewerId).stream().limit(30).map(UserDto::from).toList();
    }

    @Transactional
    public UserDto update(long id, ProfileRequest request) {
        User user = find(id);
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setCity(blankToNull(request.city()));
        user.setBio(blankToNull(request.bio()));
        user.setBirthDate(request.birthDate());
        return UserDto.from(user);
    }

    @Transactional
    public UserDto updateAvatar(long id, MultipartFile image) {
        User user = find(id);
        String previousAvatar = user.getAvatarPath();
        user.setAvatarPath(uploads.save(image));
        if (previousAvatar != null) uploads.delete(previousAvatar);
        return UserDto.from(user);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public record ProfileRequest(
            @NotBlank(message = "Укажите имя") @Size(max = 80, message = "Имя не должно превышать 80 символов") String firstName,
            @NotBlank(message = "Укажите фамилию") @Size(max = 80, message = "Фамилия не должна превышать 80 символов") String lastName,
            @Size(max = 120, message = "Название города не должно превышать 120 символов") String city,
            @Size(max = 1000, message = "Описание не должно превышать 1 000 символов") String bio,
            LocalDate birthDate) {
    }
}
