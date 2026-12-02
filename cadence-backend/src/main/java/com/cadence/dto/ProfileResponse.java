package com.cadence.dto;

/**
 * Account details shown on the profile screen. Deliberately excludes the
 * password hash — a response DTO should only carry what the UI needs.
 */
public record ProfileResponse(String username, String email, String role) {
}
