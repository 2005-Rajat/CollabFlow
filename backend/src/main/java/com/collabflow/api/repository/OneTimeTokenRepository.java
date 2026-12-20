package com.collabflow.api.repository;

import com.collabflow.api.domain.OneTimePurpose;
import com.collabflow.api.domain.OneTimeToken;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

public interface OneTimeTokenRepository extends JpaRepository<OneTimeToken, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<OneTimeToken> findByTokenHashAndPurpose(String tokenHash, OneTimePurpose purpose);

    @Modifying
    @Query("delete from OneTimeToken token where token.user.id = :userId and token.purpose = :purpose")
    int deleteForUserAndPurpose(@Param("userId") String userId, @Param("purpose") OneTimePurpose purpose);
}
