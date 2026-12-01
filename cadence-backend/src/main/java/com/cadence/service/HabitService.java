package com.cadence.service;

import com.cadence.dto.HabitRequest;
import com.cadence.dto.HabitResponse;
import com.cadence.entity.Category;
import com.cadence.entity.Habit;
import com.cadence.entity.HabitCompletion;
import com.cadence.entity.User;
import com.cadence.exception.ResourceNotFoundException;
import com.cadence.repository.CategoryRepository;
import com.cadence.repository.HabitCompletionRepository;
import com.cadence.repository.HabitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HabitService {

    private final HabitRepository habitRepository;
    private final CategoryRepository categoryRepository;
    private final HabitCompletionRepository completionRepository;
    private final UserService userService;

    public HabitService(HabitRepository habitRepository,
                        CategoryRepository categoryRepository,
                        HabitCompletionRepository completionRepository,
                        UserService userService) {
        this.habitRepository = habitRepository;
        this.categoryRepository = categoryRepository;
        this.completionRepository = completionRepository;
        this.userService = userService;
    }

    public List<HabitResponse> getAllHabits(Long userId) {
        return habitRepository.findByUserId(userId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<HabitResponse> getHabitsByArchivedStatus(Long userId, boolean archived) {
        return habitRepository.findByUserIdAndArchived(userId, archived).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public HabitResponse getHabitById(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
        return toResponse(habit);
    }

    @Transactional
    public HabitResponse createHabit(Long userId, HabitRequest request) {
        User user = userService.getCurrentUserById(userId);
        Habit habit = new Habit(request.getName(), request.getDescription());
        habit.setUser(user);
        return toResponse(habitRepository.save(habit));
    }

    @Transactional
    public HabitResponse updateHabit(Long habitId, Long userId, HabitRequest request) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
        if (request.getName() != null) {
            habit.setName(request.getName());
        }
        if (request.getDescription() != null) {
            habit.setDescription(request.getDescription());
        }
        return toResponse(habitRepository.save(habit));
    }

    @Transactional
    public void deleteHabit(Long habitId, Long userId) {
        if (!habitRepository.existsByIdAndUserId(habitId, userId)) {
            throw new ResourceNotFoundException("Habit not found with id: " + habitId);
        }
        completionRepository.deleteByHabitId(habitId);
        habitRepository.deleteById(habitId);
    }

    public List<HabitResponse> searchHabits(Long userId, String name) {
        return habitRepository.findByUserIdAndNameContainingIgnoreCase(userId, name).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public long countHabits(Long userId) {
        return habitRepository.countByUserId(userId);
    }

    public int getCurrentStreak(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));

        List<HabitCompletion> completions = completionRepository.findByHabitIdOrderByCompletionDateDesc(habitId);

        if (completions.isEmpty()) {
            return 0;
        }

        LocalDate today = LocalDate.now();
        int streak = 0;
        LocalDate expectedDate = today;

        for (HabitCompletion completion : completions) {
            if (completion.getCompletionDate().equals(expectedDate)) {
                streak++;
                expectedDate = expectedDate.minusDays(1);
            } else {
                break;
            }
        }

        return streak;
    }

    public int getLongestStreak(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));

        List<HabitCompletion> completions = completionRepository.findByHabitIdOrderByCompletionDateAsc(habitId);

        if (completions.isEmpty()) {
            return 0;
        }

        int maxStreak = 0;
        int currentStreak = 0;
        LocalDate previousDate = null;

        for (HabitCompletion completion : completions) {
            LocalDate date = completion.getCompletionDate();
            if (previousDate == null || date.equals(previousDate.plusDays(1))) {
                currentStreak++;
            } else {
                currentStreak = 1;
            }
            maxStreak = Math.max(maxStreak, currentStreak);
            previousDate = date;
        }

        return maxStreak;
    }

    @Transactional
    public HabitResponse pinHabit(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
        habit.setPinned(true);
        return toResponse(habitRepository.save(habit));
    }

    @Transactional
    public HabitResponse unpinHabit(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
        habit.setPinned(false);
        return toResponse(habitRepository.save(habit));
    }

    @Transactional
    public HabitResponse archiveHabit(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
        habit.setArchived(true);
        return toResponse(habitRepository.save(habit));
    }

    @Transactional
    public HabitResponse restoreHabit(Long habitId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
        habit.setArchived(false);
        return toResponse(habitRepository.save(habit));
    }

    @Transactional
    public HabitResponse assignCategory(Long habitId, Long categoryId, Long userId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));

        Category category = null;
        if (categoryId != null) {
            category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
        }

        habit.setCategory(category);
        return toResponse(habitRepository.save(habit));
    }

    public List<HabitResponse> getHabitsByCategory(Long userId, Long categoryId) {
        return habitRepository.findByUserIdAndCategoryId(userId, categoryId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    private HabitResponse toResponse(Habit habit) {
        Long categoryId = habit.getCategory() != null ? habit.getCategory().getId() : null;
        String categoryName = habit.getCategory() != null ? habit.getCategory().getName() : null;
        Long ownerId = habit.getUser() != null ? habit.getUser().getId() : null;
        return new HabitResponse(
            habit.getId(),
            habit.getName(),
            habit.getDescription(),
            habit.getCreatedAt(),
            habit.isArchived(),
            habit.isPinned(),
            ownerId,
            categoryId,
            categoryName
        );
    }
}
