package com.cadence.controller;

import com.cadence.dto.NotificationResponse;
import com.cadence.security.JwtUtil;
import com.cadence.service.NotificationService;
import com.cadence.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public NotificationController(NotificationService notificationService,
                                  JwtUtil jwtUtil,
                                  UserService userService) {
        this.notificationService = notificationService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    private Long getUserId(String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        return userService.getCurrentUser(username).getId();
    }

    @GetMapping
    public List<NotificationResponse> list(@RequestHeader("Authorization") String authHeader) {
        return notificationService.listForUser(getUserId(authHeader));
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(@RequestHeader("Authorization") String authHeader) {
        return Map.of("count", notificationService.unreadCount(getUserId(authHeader)));
    }

    @PutMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id,
                                         @RequestHeader("Authorization") String authHeader) {
        return notificationService.markRead(id, getUserId(authHeader));
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllRead(@RequestHeader("Authorization") String authHeader) {
        notificationService.markAllRead(getUserId(authHeader));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @RequestHeader("Authorization") String authHeader) {
        notificationService.delete(id, getUserId(authHeader));
        return ResponseEntity.noContent().build();
    }
}
