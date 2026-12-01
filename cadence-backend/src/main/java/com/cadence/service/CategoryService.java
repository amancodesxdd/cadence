package com.cadence.service;

import com.cadence.dto.CategoryRequest;
import com.cadence.dto.CategoryResponse;
import com.cadence.entity.Category;
import com.cadence.exception.ResourceNotFoundException;
import com.cadence.repository.CategoryRepository;
import com.cadence.repository.HabitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final HabitRepository habitRepository;
    private final UserService userService;

    public CategoryService(CategoryRepository categoryRepository,
                           HabitRepository habitRepository,
                           UserService userService) {
        this.categoryRepository = categoryRepository;
        this.habitRepository = habitRepository;
        this.userService = userService;
    }

    public List<CategoryResponse> getAllCategories(Long userId) {
        List<Category> categories = categoryRepository.findByUserId(userId);
        return categories.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public CategoryResponse getCategoryById(Long id, Long userId) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        return toResponse(category);
    }

    @Transactional
    public CategoryResponse createCategory(Long userId, CategoryRequest request) {
        Category category = new Category(request.getName(), userId);
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, Long userId, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        category.setName(request.getName());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(Long id, Long userId) {
        if (!categoryRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Category not found with id: " + id);
        }
        categoryRepository.deleteById(id);
    }

    private CategoryResponse toResponse(Category category) {
        Long habitCount = habitRepository.countByCategoryIdAndUserId(category.getId(), category.getUserId());
        return new CategoryResponse(category.getId(), category.getName(), habitCount);
    }
}
