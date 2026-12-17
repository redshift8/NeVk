package com.nevk.user;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal Long userId) {
        return service.get(userId);
    }

    @PutMapping("/me")
    public UserDto updateMe(@AuthenticationPrincipal Long userId, @Valid @RequestBody UserService.ProfileRequest request) {
        return service.update(userId, request);
    }

    @PostMapping("/me/avatar")
    public UserDto updateAvatar(@AuthenticationPrincipal Long userId, @RequestParam("image") MultipartFile image) {
        return service.updateAvatar(userId, image);
    }

    @GetMapping("/search")
    public List<UserDto> search(@RequestParam(defaultValue = "") String q, @AuthenticationPrincipal Long userId) {
        return service.search(q, userId);
    }

    @GetMapping("/{id}")
    public UserDto get(@PathVariable long id) {
        return service.get(id);
    }
}
