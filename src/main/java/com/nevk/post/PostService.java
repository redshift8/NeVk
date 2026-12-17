package com.nevk.post;

import com.nevk.common.UploadService;
import com.nevk.user.User;
import com.nevk.user.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PostService {
    private final PostRepository posts;
    private final PostLikeRepository likes;
    private final CommentRepository comments;
    private final UserService users;
    private final UploadService uploads;

    public PostService(PostRepository posts, PostLikeRepository likes, CommentRepository comments,
                       UserService users, UploadService uploads) {
        this.posts = posts;
        this.likes = likes;
        this.comments = comments;
        this.users = users;
        this.uploads = uploads;
    }

    @Transactional(readOnly = true)
    public List<PostDto> list(Long authorId, long viewerId) {
        List<Post> result = authorId == null
                ? posts.findAllByOrderByCreatedAtDesc()
                : posts.findByAuthorIdOrderByCreatedAtDesc(authorId);
        return result.stream().map(post -> toDto(post, viewerId)).toList();
    }

    @Transactional
    public PostDto create(long authorId, String content, MultipartFile image) {
        String text = content == null ? "" : content.trim();
        if (text.length() > 5000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Публикация может содержать не более 5 000 символов");
        }
        if (text.isEmpty() && (image == null || image.isEmpty())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Добавьте текст или фотографию");
        }
        String imagePath = image == null || image.isEmpty() ? null : uploads.save(image);
        Post post = posts.save(new Post(users.find(authorId), text, imagePath));
        return toDto(post, authorId);
    }

    @Transactional
    public void delete(long postId, long userId) {
        Post post = find(postId);
        if (!post.getAuthor().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Вы можете удалять только свои публикации");
        }
        posts.delete(post);
        uploads.delete(post.getImagePath());
    }

    @Transactional
    public PostDto toggleLike(long postId, long userId) {
        Post post = find(postId);
        if (likes.existsByPostIdAndUserId(postId, userId)) {
            likes.deleteByPostIdAndUserId(postId, userId);
        } else {
            likes.save(new PostLike(post, users.find(userId)));
        }
        return toDto(post, userId);
    }

    @Transactional(readOnly = true)
    public Post find(long postId) {
        return posts.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Публикация не найдена"));
    }

    private PostDto toDto(Post post, long viewerId) {
        User author = post.getAuthor();
        return new PostDto(post.getId(), author.getId(), author.getFirstName() + " " + author.getLastName(),
                author.getAvatarPath(), post.getContent(), post.getImagePath(), post.getCreatedAt(),
                likes.countByPostId(post.getId()), comments.countByPostId(post.getId()),
                likes.existsByPostIdAndUserId(post.getId(), viewerId), author.getId() == viewerId);
    }
}
