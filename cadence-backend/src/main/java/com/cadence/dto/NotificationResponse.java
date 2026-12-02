package com.cadence.dto;

import com.cadence.entity.NotificationType;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class NotificationResponse {

    private final Long id;
    private final Long habitId;
    private final String habitName;
    private final NotificationType type;
    private final String title;
    private final String body;
    private final LocalDate forDate;
    private final LocalDateTime createdAt;
    private final boolean read;

    public NotificationResponse(Long id, Long habitId, String habitName,
                                NotificationType type, String title, String body,
                                LocalDate forDate, LocalDateTime createdAt, boolean read) {
        this.id = id;
        this.habitId = habitId;
        this.habitName = habitName;
        this.type = type;
        this.title = title;
        this.body = body;
        this.forDate = forDate;
        this.createdAt = createdAt;
        this.read = read;
    }

    public Long getId() { return id; }
    public Long getHabitId() { return habitId; }
    public String getHabitName() { return habitName; }
    public NotificationType getType() { return type; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public LocalDate getForDate() { return forDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public boolean isRead() { return read; }
}
