package com.cadence.dto;

import java.time.LocalDateTime;

public class HabitResponse {

    private Long id;
    private String name;
    private String description;
    private LocalDateTime createdAt;
    private boolean archived;
    private boolean pinned;
    private Long userId;
    private Long categoryId;
    private String categoryName;
    private boolean reminderEnabled;
    private String reminderTime;
    private String reminderDays;

    public HabitResponse(Long id, String name, String description,
                         LocalDateTime createdAt, boolean archived, boolean pinned,
                         Long userId, Long categoryId, String categoryName,
                         boolean reminderEnabled, String reminderTime, String reminderDays) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.createdAt = createdAt;
        this.archived = archived;
        this.pinned = pinned;
        this.userId = userId;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.reminderEnabled = reminderEnabled;
        this.reminderTime = reminderTime;
        this.reminderDays = reminderDays;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public boolean isArchived() { return archived; }
    public boolean isPinned() { return pinned; }
    public Long getUserId() { return userId; }
    public Long getCategoryId() { return categoryId; }
    public String getCategoryName() { return categoryName; }
    public boolean isReminderEnabled() { return reminderEnabled; }
    public String getReminderTime() { return reminderTime; }
    public String getReminderDays() { return reminderDays; }
}
