package com.nevk.friendship;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
public class FriendshipController {
    private final FriendshipService service;

    public FriendshipController(FriendshipService service) {
        this.service = service;
    }

    @GetMapping
    public List<FriendshipDto> list(@RequestParam String type, @AuthenticationPrincipal Long userId) {
        return service.list(userId, type);
    }

    @PostMapping("/{targetId}")
    @ResponseStatus(HttpStatus.CREATED)
    public FriendshipDto request(@PathVariable long targetId, @AuthenticationPrincipal Long userId) {
        return service.request(userId, targetId);
    }

    @PatchMapping("/{relationshipId}/accept")
    public FriendshipDto accept(@PathVariable long relationshipId, @AuthenticationPrincipal Long userId) {
        return service.accept(relationshipId, userId);
    }

    @DeleteMapping("/{relationshipId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable long relationshipId, @AuthenticationPrincipal Long userId) {
        service.remove(relationshipId, userId);
    }
}
