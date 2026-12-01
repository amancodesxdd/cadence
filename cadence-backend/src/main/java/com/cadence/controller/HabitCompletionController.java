package com.cadence.controller;

import com.cadence.dto.HabitCompletionRequest;
import com.cadence.dto.HabitCompletionResponse;
import com.cadence.security.JwtUtil;
import com.cadence.service.HabitCompletionService;
import com.cadence.service.UserService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/habits/{habitId}/completions")
public class HabitCompletionController {

    private final HabitCompletionService completionService;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public HabitCompletionController(HabitCompletionService completionService,
                                     JwtUtil jwtUtil,
                                     UserService userService) {
        this.completionService = completionService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    private Long getUserId(String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        return userService.getCurrentUser(username).getId();
    }

    @PostMapping
    public HabitCompletionResponse markCompleted(
        @PathVariable Long habitId,
        @Valid @RequestBody HabitCompletionRequest request,
        @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return completionService.markCompleted(userId, habitId, request);
    }

    @DeleteMapping("/{date}")
    public void undoCompletion(
        @PathVariable Long habitId,
        @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        completionService.undoCompletion(habitId, date, userId);
    }

    @GetMapping
    public List<HabitCompletionResponse> getHistory(@PathVariable Long habitId,
                                                    @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return completionService.getCompletionHistory(habitId, userId);
    }

    @GetMapping("/{date}/status")
    public boolean isCompletedOn(@PathVariable Long habitId,
                                 @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                 @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return completionService.isCompletedOn(habitId, date, userId);
    }
}
