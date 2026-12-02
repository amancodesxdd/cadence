package com.cadence.entity;

/**
 * The kinds of alerts Cadence can raise for a user.
 *
 * REMINDER — the clock reached a habit's reminder time and it is still unchecked.
 * MISSED   — the habit's daily window has closed without a check-in.
 */
public enum NotificationType {
    REMINDER,
    MISSED
}
