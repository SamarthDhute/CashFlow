package com.pennypilot.service.impl;

import com.pennypilot.dto.request.CategoryRequestDto;
import com.pennypilot.dto.response.CategoryResponseDto;
import com.pennypilot.entity.Category;
import com.pennypilot.exception.ConflictException;
import com.pennypilot.exception.ResourceNotFoundException;
import com.pennypilot.mapper.CategoryMapper;
import com.pennypilot.repository.CategoryRepository;
import com.pennypilot.repository.ExpenseRepository;
import com.pennypilot.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryMapper categoryMapper;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDto> getAllCategories(boolean activeOnly) {
        List<Category> categories = activeOnly
                ? categoryRepository.findByIsActiveTrue()
                : categoryRepository.findAll();
        return categories.stream()
                .map(categoryMapper::toResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponseDto getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        return categoryMapper.toResponseDto(category);
    }

    @Override
    @Transactional
    public CategoryResponseDto createCategory(CategoryRequestDto requestDto) {
        if (categoryRepository.existsByNameIgnoreCase(requestDto.getName().trim())) {
            throw new ConflictException("Category with name '" + requestDto.getName() + "' already exists");
        }

        Category category = categoryMapper.toEntity(requestDto);
        category.setName(requestDto.getName().trim());
        if (category.getColorCode() == null || category.getColorCode().isBlank()) {
            category.setColorCode("#4F46E5");
        }
        if (category.getIsActive() == null) {
            category.setIsActive(true);
        }
        if (category.getIsDefault() == null) {
            category.setIsDefault(false);
        }

        Category saved = categoryRepository.save(category);
        return categoryMapper.toResponseDto(saved);
    }

    @Override
    @Transactional
    public CategoryResponseDto updateCategory(Long id, CategoryRequestDto requestDto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(requestDto.getName().trim(), id)) {
            throw new ConflictException("Category with name '" + requestDto.getName() + "' already exists");
        }

        categoryMapper.updateEntityFromDto(requestDto, category);
        category.setName(requestDto.getName().trim());
        Category updated = categoryRepository.save(category);
        return categoryMapper.toResponseDto(updated);
    }

    @Override
    @Transactional
    public void deleteCategory(Long id, boolean force) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        long expenseCount = expenseRepository.countByCategoryId(id);

        if (expenseCount > 0) {
            if (!force) {
                throw new ConflictException("Cannot delete category referenced by " + expenseCount +
                        " expenses. Use force=true to soft-deactivate instead.");
            }
            // Soft delete by deactivating
            category.setIsActive(false);
            categoryRepository.save(category);
        } else {
            // Hard delete allowed when zero expenses attached
            categoryRepository.delete(category);
        }
    }
}
