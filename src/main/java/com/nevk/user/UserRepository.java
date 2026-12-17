package com.nevk.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);

    @Query("""
            select u from User u
            where u.id <> :viewerId
              and (lower(u.firstName) like lower(concat('%', :query, '%'))
                or lower(u.lastName) like lower(concat('%', :query, '%')))
            order by u.firstName, u.lastName
            """)
    List<User> search(@Param("query") String query, @Param("viewerId") long viewerId);
}
