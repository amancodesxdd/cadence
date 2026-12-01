package com.cadence.controller;

import com.cadence.dto.CategoryRequest;
import com.cadence.dto.CategoryResponse;
import com.cadence.security.JwtUtil;
import com.cadence.service.CategoryService;
import com.cadence.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public CategoryController(CategoryService categoryService,
                              JwtUtil jwtUtil,
                              UserService userService) {
        this.categoryService = categoryService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    private Long getUserId(String authHeader) {
        String username = jwtUtil.extractUsername(authHeader.substring(7));
        return userService.getCurrentUser(username).getId();
    }

    @GetMapping
    public List<CategoryResponse> listCategories(@RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return categoryService.getAllCategories(userId);
    }

    @GetMapping("/{id}")
    public CategoryResponse getCategory(@PathVariable Long id,
                                        @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return categoryService.getCategoryById(id, userId);
    }

    @PostMapping
    public CategoryResponse createCategory(@Valid @RequestBody CategoryRequest request,
                                           @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return categoryService.createCategory(userId, request);
    }

    @PutMapping("/{id}")
    public CategoryResponse updateCategory(@PathVariable Long id,
                                           @Valid @RequestBody CategoryRequest request,
                                           @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        return categoryService.updateCategory(id, userId, request);
    }

    @DeleteMapping("/{id}")
    public void deleteCategory(@PathVariable Long id,
                               @RequestHeader("Authorization") String authHeader) {
        Long userId = getUserId(authHeader);
        categoryService.deleteCategory(id, userId);
    }
}
