package com.nevk.post;

import java.time.Instant;

public record PostDto(
        long id,
        long authorId,
        String authorName,
        String authorAvatarUrl,
        String content,
        String imageUrl,
        Instant createdAt,
        long likeCount,
        long commentCount,
        boolean liked,
        boolean owned) {
}
