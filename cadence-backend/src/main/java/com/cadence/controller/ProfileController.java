package com.cadence.controller;

import com.cadence.dto.ProfileResponse;
import com.cadence.entity.User;
import com.cadence.security.JwtUtil;
import com.cadence.service.UserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final JwtUtil jwtUtil;
    private final UserService userService;

    public ProfileController(JwtUtil jwtUtil, UserService userService) {
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    @GetMapping
    public ProfileResponse profile(@RequestHeader("Authorization") String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        User user = userService.getCurrentUser(username);
        return new ProfileResponse(user.getUsername(), user.getEmail(), user.getRole());
    }
}
