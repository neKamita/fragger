package com.fragger.core.repository;

import com.fragger.core.entity.Demo;
import com.fragger.core.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * JPA Repository for Demo entity.
 */
@Repository
public interface DemoRepository extends JpaRepository<Demo, UUID> {

    Page<Demo> findByUser(User user, Pageable pageable);

    List<Demo> findByUserAndParsingStatus(User user, String status);

    List<Demo> findByParsingStatus(String status);

    long countByUserAndParsingStatus(User user, String status);
}
