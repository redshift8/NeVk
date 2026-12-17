package com.nevk.post;

import com.nevk.user.User;
import com.nevk.user.UserService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CommentService {
    private final CommentRepository comments;
    private final PostService posts;
    private final UserService users;

    public CommentService(CommentRepository comments, PostService posts, UserService users) {
        this.comments = comments;
        this.posts = posts;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<CommentDto> list(long postId, long viewerId) {
        posts.find(postId);
        return comments.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(comment -> toDto(comment, viewerId)).toList();
    }

    @Transactional
    public CommentDto create(long postId, long authorId, CommentRequest request) {
        Post post = posts.find(postId);
        User author = users.find(authorId);
        Comment comment = comments.save(new Comment(post, author, request.content().trim()));
        return toDto(comment, authorId);
    }

    @Transactional
    public void delete(long commentId, long userId) {
        Comment comment = comments.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Комментарий не найден"));
        if (!comment.getAuthor().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Вы можете удалять только свои комментарии");
        }
        comments.delete(comment);
    }

    private CommentDto toDto(Comment comment, long viewerId) {
        User author = comment.getAuthor();
        return new CommentDto(comment.getId(), author.getId(), author.getFirstName() + " " + author.getLastName(),
                author.getAvatarPath(), comment.getContent(), comment.getCreatedAt(),
                author.getId() == viewerId);
    }

    public record CommentRequest(
            @NotBlank(message = "Введите комментарий")
            @Size(max = 1000, message = "Комментарий не должен превышать 1 000 символов") String content) {
    }
}
