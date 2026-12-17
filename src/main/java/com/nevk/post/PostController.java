package com.nevk.post;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PostController {
    private final PostService posts;
    private final CommentService comments;

    public PostController(PostService posts, CommentService comments) {
        this.posts = posts;
        this.comments = comments;
    }

    @GetMapping("/posts")
    public List<PostDto> list(@RequestParam(required = false) Long userId, @AuthenticationPrincipal Long viewerId) {
        return posts.list(userId, viewerId);
    }

    @PostMapping("/posts")
    @ResponseStatus(HttpStatus.CREATED)
    public PostDto create(@AuthenticationPrincipal Long userId,
                          @RequestParam(defaultValue = "") String content,
                          @RequestParam(required = false) MultipartFile image) {
        return posts.create(userId, content, image);
    }

    @DeleteMapping("/posts/{postId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long postId, @AuthenticationPrincipal Long userId) {
        posts.delete(postId, userId);
    }

    @PutMapping("/posts/{postId}/like")
    public PostDto toggleLike(@PathVariable long postId, @AuthenticationPrincipal Long userId) {
        return posts.toggleLike(postId, userId);
    }

    @GetMapping("/posts/{postId}/comments")
    public List<CommentDto> comments(@PathVariable long postId, @AuthenticationPrincipal Long userId) {
        return comments.list(postId, userId);
    }

    @PostMapping("/posts/{postId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto comment(@PathVariable long postId, @AuthenticationPrincipal Long userId,
                              @Valid @RequestBody CommentService.CommentRequest request) {
        return comments.create(postId, userId, request);
    }

    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(@PathVariable long commentId, @AuthenticationPrincipal Long userId) {
        comments.delete(commentId, userId);
    }
}
