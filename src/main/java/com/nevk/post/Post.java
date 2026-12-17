package com.nevk.post;

import com.nevk.user.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "posts")
public class Post {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;
    @Column(nullable = false, length = 5000)
    private String content;
    @Column(name = "image_path", length = 500)
    private String imagePath;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected Post() {
    }

    public Post(User author, String content, String imagePath) {
        this.author = author;
        this.content = content;
        this.imagePath = imagePath;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public User getAuthor() { return author; }
    public String getContent() { return content; }
    public String getImagePath() { return imagePath; }
    public Instant getCreatedAt() { return createdAt; }
}
