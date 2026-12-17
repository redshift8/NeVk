package com.nevk.user;

import java.time.LocalDate;

public record UserDto(
        long id,
        String firstName,
        String lastName,
        String city,
        String bio,
        LocalDate birthDate,
        String avatarUrl) {
    public static UserDto from(User user) {
        return new UserDto(user.getId(), user.getFirstName(), user.getLastName(),
                user.getCity(), user.getBio(), user.getBirthDate(), user.getAvatarPath());
    }

    public String fullName() {
        return firstName + " " + lastName;
    }
}
