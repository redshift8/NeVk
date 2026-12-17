package com.nevk.friendship;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    Optional<Friendship> findByRequesterIdAndAddresseeId(long requesterId, long addresseeId);

    @Query("""
            select f from Friendship f
            where (f.requester.id = :userId or f.addressee.id = :userId)
              and f.status = :status
            order by f.createdAt desc
            """)
    List<Friendship> findForUser(@Param("userId") long userId, @Param("status") FriendshipStatus status);

    List<Friendship> findByAddresseeIdAndStatusOrderByCreatedAtDesc(long userId, FriendshipStatus status);
    List<Friendship> findByRequesterIdAndStatusOrderByCreatedAtDesc(long userId, FriendshipStatus status);

    Optional<Friendship> findByIdAndAddresseeIdAndStatus(long id, long addresseeId, FriendshipStatus status);

    @Query("""
            select f from Friendship f
            where ((f.requester.id = :firstId and f.addressee.id = :secondId)
                or (f.requester.id = :secondId and f.addressee.id = :firstId))
            """)
    Optional<Friendship> findBetween(@Param("firstId") long firstId, @Param("secondId") long secondId);
}
