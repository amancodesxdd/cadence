package com.cadence.repository;

import java.util.List;
import com.cadence.entity.Habit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface HabitRepository extends JpaRepository<Habit, Long> {

    List<Habit> findByNameContainingIgnoreCase(String name);

    long countByCategoryId(Long categoryId);

    List<Habit> findByCategoryId(Long categoryId);

    List<Habit> findByArchived(boolean archived);

    List<Habit> findByUserId(Long userId);

    List<Habit> findByUserIdAndArchived(Long userId, boolean archived);

    Optional<Habit> findByIdAndUserId(Long id, Long userId);

    boolean existsByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    long countByCategoryIdAndUserId(Long categoryId, Long userId);

    List<Habit> findByUserIdAndNameContainingIgnoreCase(Long userId, String name);

    List<Habit> findByUserIdAndCategoryId(Long userId, Long categoryId);

    List<Habit> findByArchivedFalse();

    List<Habit> findByReminderEnabledTrueAndArchivedFalse();
}
