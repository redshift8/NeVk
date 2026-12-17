package com.nevk.friendship;

import com.nevk.user.User;
import com.nevk.user.UserDto;
import com.nevk.user.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class FriendshipService {
    private final FriendshipRepository friendships;
    private final UserService users;

    public FriendshipService(FriendshipRepository friendships, UserService users) {
        this.friendships = friendships;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<FriendshipDto> list(long userId, String type) {
        return switch (type) {
            case "incoming" -> friendships.findByAddresseeIdAndStatusOrderByCreatedAtDesc(userId, FriendshipStatus.PENDING)
                    .stream().map(f -> toDto(f, f.getRequester())).toList();
            case "outgoing" -> friendships.findByRequesterIdAndStatusOrderByCreatedAtDesc(userId, FriendshipStatus.PENDING)
                    .stream().map(f -> toDto(f, f.getAddressee())).toList();
            case "friends" -> friendships.findForUser(userId, FriendshipStatus.ACCEPTED).stream()
                    .map(f -> toDto(f, f.getRequester().getId() == userId ? f.getAddressee() : f.getRequester())).toList();
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Неизвестный список друзей");
        };
    }

    @Transactional
    public FriendshipDto request(long userId, long targetId) {
        if (userId == targetId) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Нельзя отправить заявку самому себе");
        }
        User requester = users.find(userId);
        User addressee = users.find(targetId);
        if (friendships.findBetween(userId, targetId).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Заявка или дружба с этим пользователем уже существует");
        }
        Friendship friendship = friendships.save(new Friendship(requester, addressee));
        return toDto(friendship, addressee);
    }

    @Transactional
    public FriendshipDto accept(long relationshipId, long userId) {
        Friendship friendship = friendships.findByIdAndAddresseeIdAndStatus(
                        relationshipId, userId, FriendshipStatus.PENDING)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Входящая заявка не найдена"));
        friendship.accept();
        return toDto(friendship, friendship.getRequester());
    }

    @Transactional
    public void remove(long relationshipId, long userId) {
        Friendship friendship = friendships.findById(relationshipId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Заявка или дружба не найдена"));
        if (!friendship.getRequester().getId().equals(userId) && !friendship.getAddressee().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Вы не можете изменять чужие заявки или дружбу");
        }
        friendships.delete(friendship);
    }

    private FriendshipDto toDto(Friendship friendship, User person) {
        return new FriendshipDto(friendship.getId(), UserDto.from(person), friendship.getStatus().name());
    }
}
