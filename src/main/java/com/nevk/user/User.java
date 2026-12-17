package com.nevk.user;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 254)
    private String email;
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;
    @Column(name = "first_name", nullable = false, length = 80)
    private String firstName;
    @Column(name = "last_name", nullable = false, length = 80)
    private String lastName;
    @Column(length = 120)
    private String city;
    @Column(length = 1000)
    private String bio;
    @Column(name = "birth_date")
    private LocalDate birthDate;
    @Column(name = "avatar_path", length = 500)
    private String avatarPath;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected User() {
    }

    public User(String email, String passwordHash, String firstName, String lastName) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.firstName = firstName;
        this.lastName = lastName;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getCity() { return city; }
    public String getBio() { return bio; }
    public LocalDate getBirthDate() { return birthDate; }
    public String getAvatarPath() { return avatarPath; }
    public Instant getCreatedAt() { return createdAt; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setCity(String city) { this.city = city; }
    public void setBio(String bio) { this.bio = bio; }
    public void setBirthDate(LocalDate birthDate) { this.birthDate = birthDate; }
    public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }
}
