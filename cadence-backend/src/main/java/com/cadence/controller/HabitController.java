package com.cadence.controller;

import com.cadence.dto.HabitCategoryAssignmentRequest;
import com.cadence.dto.HabitRequest;
import com.cadence.dto.HabitResponse;
import com.cadence.security.JwtUtil;
import com.cadence.service.HabitService;
import com.cadence.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/habits")
public class HabitController {

    private final HabitService habitService;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public HabitController(HabitService habitService,
                           JwtUtil jwtUtil,
                           UserService userService) {
        this.habitService = habitService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    private Long getUserId(String username) {
        return userService.getCurrentUser(username).getId();
    }

    @GetMapping
    public List<HabitResponse> listHabits(@RequestParam(required = false) Boolean archived,
                                          @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        if (archived != null) {
            return habitService.getHabitsByArchivedStatus(userId, archived);
        }
        return habitService.getAllHabits(userId);
    }

    @GetMapping("/{id}")
    public HabitResponse getHabit(@PathVariable Long id,
                                  @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.getHabitById(id, userId);
    }

    @PostMapping
    public HabitResponse createHabit(@Valid @RequestBody HabitRequest request,
                                     @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.createHabit(userId, request);
    }

    @PutMapping("/{id}")
    public HabitResponse updateHabit(@PathVariable Long id,
                                     @Valid @RequestBody HabitRequest request,
                                     @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.updateHabit(id, userId, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHabit(@PathVariable Long id,
                                            @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        habitService.deleteHabit(id, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<HabitResponse> searchHabits(@RequestParam String name,
                                            @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.searchHabits(userId, name);
    }

    @GetMapping("/count")
    public long countHabits(@RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.countHabits(userId);
    }

    @PutMapping("/{id}/pin")
    public HabitResponse pinHabit(@PathVariable Long id,
                                  @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.pinHabit(id, userId);
    }

    @PutMapping("/{id}/unpin")
    public HabitResponse unpinHabit(@PathVariable Long id,
                                    @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.unpinHabit(id, userId);
    }

    @PutMapping("/{id}/archive")
    public HabitResponse archiveHabit(@PathVariable Long id,
                                      @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.archiveHabit(id, userId);
    }

    @PutMapping("/{id}/restore")
    public HabitResponse restoreHabit(@PathVariable Long id,
                                      @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.restoreHabit(id, userId);
    }

    @GetMapping("/{id}/streaks/current")
    public int getCurrentStreak(@PathVariable Long id,
                                @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.getCurrentStreak(id, userId);
    }

    @GetMapping("/{id}/streaks/longest")
    public int getLongestStreak(@PathVariable Long id,
                                @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.getLongestStreak(id, userId);
    }

    @PutMapping("/{habitId}/category")
    public HabitResponse assignCategory(@PathVariable Long habitId,
                                        @RequestBody HabitCategoryAssignmentRequest request,
                                        @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.assignCategory(habitId, request.getCategoryId(), userId);
    }

    @GetMapping("/category/{categoryId}")
    public List<HabitResponse> getHabitsByCategory(@PathVariable Long categoryId,
                                                   @RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        Long userId = getUserId(username);
        return habitService.getHabitsByCategory(userId, categoryId);
    }
}
