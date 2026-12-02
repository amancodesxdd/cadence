package com.cadence.service;

import com.cadence.dto.NotificationResponse;
import com.cadence.entity.Habit;
import com.cadence.entity.Notification;
import com.cadence.entity.NotificationType;
import com.cadence.exception.ResourceNotFoundException;
import com.cadence.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<NotificationResponse> listForUser(Long userId) {
        return notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public long unreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));
        if (!notification.isRead()) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
        return toResponse(notification);
    }

    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository.markAllRead(userId);
    }

    @Transactional
    public void delete(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));
        notificationRepository.delete(notification);
    }

    /**
     * Writes an alert unless one already exists for this habit/type/day.
     * The scheduler runs frequently, so this guard is what keeps a single
     * reminder from turning into dozens of rows.
     */
    @Transactional
    public void notifyOnce(Habit habit, NotificationType type, LocalDate forDate,
                           String title, String body) {
        Long userId = habit.getUser() != null ? habit.getUser().getId() : null;
        if (userId == null) {
            return;
        }
        boolean exists = notificationRepository.existsByUserIdAndHabitIdAndTypeAndForDate(
            userId, habit.getId(), type, forDate);
        if (exists) {
            return;
        }

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setHabitId(habit.getId());
        notification.setHabitName(habit.getName());
        notification.setType(type);
        notification.setTitle(title);
        notification.setBody(body);
        notification.setForDate(forDate);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setRead(false);
        notificationRepository.save(notification);
    }

    private NotificationResponse toResponse(Notification notification) {
        return new NotificationResponse(
            notification.getId(),
            notification.getHabitId(),
            notification.getHabitName(),
            notification.getType(),
            notification.getTitle(),
            notification.getBody(),
            notification.getForDate(),
            notification.getCreatedAt(),
            notification.isRead()
        );
    }
}
