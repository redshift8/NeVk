package com.nevk.post;

import com.nevk.common.UploadService;
import com.nevk.user.User;
import com.nevk.user.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class PostServiceTest {
    @Test
    void onlyPostOwnerCanDeletePost() {
        PostRepository posts = mock(PostRepository.class);
        Post post = mock(Post.class);
        User author = mock(User.class);
        when(post.getAuthor()).thenReturn(author);
        when(author.getId()).thenReturn(10L);
        when(posts.findById(42L)).thenReturn(Optional.of(post));

        PostService service = new PostService(
                posts, mock(PostLikeRepository.class), mock(CommentRepository.class),
                mock(UserService.class), mock(UploadService.class));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.delete(42L, 11L));

        assertEquals(403, exception.getStatusCode().value());
        verify(posts, never()).delete(post);
    }
}
