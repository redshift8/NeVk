package com.nevk.friendship;

import com.nevk.user.UserDto;

public record FriendshipDto(long relationshipId, UserDto user, String status) {
}
