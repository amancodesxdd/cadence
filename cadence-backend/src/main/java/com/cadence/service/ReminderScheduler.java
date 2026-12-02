package com.cadence.service;

import com.cadence.entity.Habit;
import com.cadence.entity.NotificationType;
import com.cadence.repository.HabitCompletionRepository;
import com.cadence.repository.HabitRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Turns habit schedules into notifications.
 *
 * Every tick it looks at active habits and asks two questions:
 *   1. Did a reminder time just arrive?  → REMINDER notification
 *   2. Has the habit's window closed with no check-in? → MISSED notification
 *
 * The job is intentionally idempotent: notificationService.notifyOnce() dedupes
 * on (user, habit, type, day), so a restart or a slow tick can never double-send.
 */
@Component
public class ReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(ReminderScheduler.class);
    private static final LocalTime LATEST_MISSED_TIME = LocalTime.of(23, 30);

    private final HabitRepository habitRepository;
    private final HabitCompletionRepository completionRepository;
    private final NotificationService notificationService;

    /**
     * How long after the reminder time we still consider it "on time". This
     * covers a short server restart without missing the reminder entirely.
     */
    @Value("${cadence.reminders.catch-up-minutes:5}")
    private long catchUpMinutes;

    /**
     * How long after the reminder time a habit counts as missed.
     */
    @Value("${cadence.reminders.missed-grace-minutes:180}")
    private long missedGraceMinutes;

    /**
     * Fallback deadline for habits that have no reminder time configured.
     */
    @Value("${cadence.reminders.fallback-missed-time:21:00}")
    private String fallbackMissedTime;

    public ReminderScheduler(HabitRepository habitRepository,
                             HabitCompletionRepository completionRepository,
                             NotificationService notificationService) {
        this.habitRepository = habitRepository;
        this.completionRepository = completionRepository;
        this.notificationService = notificationService;
    }

    @Scheduled(
        fixedDelayString = "${cadence.reminders.tick-ms:30000}",
        initialDelayString = "${cadence.reminders.initial-delay-ms:15000}"
    )
    @Transactional
    public void tick() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();
        LocalTime currentTime = now.toLocalTime();

        List<Habit> activeHabits = habitRepository.findByArchivedFalse();

        for (Habit habit : activeHabits) {
            if (!isScheduledToday(habit, today)) {
                continue;
            }

            boolean doneToday = completionRepository
                .existsByHabitIdAndCompletionDate(habit.getId(), today);

            sendReminderIfDue(habit, today, currentTime, doneToday);
            sendMissedIfOverdue(habit, today, currentTime, doneToday);
        }
    }

    private void sendReminderIfDue(Habit habit, LocalDate today,
                                   LocalTime currentTime, boolean doneToday) {
        if (!habit.isReminderEnabled() || doneToday || habit.getReminderTime() == null) {
            return;
        }

        LocalTime reminderTime = habit.getReminderTime();
        LocalTime windowEnd = reminderTime.plusMinutes(Math.max(1, catchUpMinutes));

        boolean insideWindow = !currentTime.isBefore(reminderTime) && currentTime.isBefore(windowEnd);
        if (!insideWindow) {
            return;
        }

        String body = habit.getDescription() != null && !habit.getDescription().isBlank()
            ? habit.getDescription()
            : "A small check-in is all it takes.";

        notificationService.notifyOnce(
            habit,
            NotificationType.REMINDER,
            today,
            "Time for " + habit.getName(),
            body
        );
        log.debug("Reminder queued for habit {} ({})", habit.getId(), reminderTime);
    }

    private void sendMissedIfOverdue(Habit habit, LocalDate today,
                                     LocalTime currentTime, boolean doneToday) {
        if (doneToday) {
            return;
        }

        // A habit created today hasn't had a full day yet; don't call it missed.
        if (habit.getCreatedAt() != null
            && habit.getCreatedAt().toLocalDate().equals(today)) {
            return;
        }

        LocalTime deadline = missedDeadline(habit);
        if (currentTime.isBefore(deadline)) {
            return;
        }

        notificationService.notifyOnce(
            habit,
            NotificationType.MISSED,
            today,
            "Missed: " + habit.getName(),
            "No check-in today. If you still have a minute, do the smallest version."
        );
        log.debug("Missed notification queued for habit {}", habit.getId());
    }

    private LocalTime missedDeadline(Habit habit) {
        if (!habit.isReminderEnabled() || habit.getReminderTime() == null) {
            return parseFallbackTime();
        }

        LocalTime reminderTime = habit.getReminderTime();
        LocalTime deadline = reminderTime.plusMinutes(Math.max(0, missedGraceMinutes));

        // plusMinutes() wraps around midnight. A reminder late in the evening
        // should not push its "missed" alert into the next day, so clamp it.
        if (deadline.isBefore(reminderTime)) {
            return LATEST_MISSED_TIME;
        }
        return deadline.isAfter(LATEST_MISSED_TIME) ? LATEST_MISSED_TIME : deadline;
    }

    private LocalTime parseFallbackTime() {
        try {
            return LocalTime.parse(fallbackMissedTime);
        } catch (DateTimeParseException ex) {
            log.warn("Invalid cadence.reminders.fallback-missed-time '{}', using 21:00",
                fallbackMissedTime);
            return LocalTime.of(21, 0);
        }
    }

    /**
     * A habit is scheduled today when no custom days are set (every day) or
     * when today's ISO day number is in the comma-separated list.
     */
    private boolean isScheduledToday(Habit habit, LocalDate date) {
        Set<Integer> days = parseDays(habit.getReminderDays());
        if (days.isEmpty()) {
            return true;
        }
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        return days.contains(dayOfWeek.getValue());
    }

    private Set<Integer> parseDays(String reminderDays) {
        if (reminderDays == null || reminderDays.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(reminderDays.split(","))
            .map(String::trim)
            .filter(value -> !value.isEmpty())
            .map(value -> {
                try {
                    return Integer.parseInt(value);
                } catch (NumberFormatException ex) {
                    return -1;
                }
            })
            .filter(value -> value >= 1 && value <= 7)
            .collect(Collectors.toSet());
    }
}
