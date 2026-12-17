package com.nevk.post;

import java.time.Instant;

public record CommentDto(
        long id,
        long authorId,
        String authorName,
        String authorAvatarUrl,
        String content,
        Instant createdAt,
        boolean owned) {
}
