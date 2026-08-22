package com.pennypilot.service.impl;

import com.pennypilot.dto.request.ExpenseRequestDto;
import com.pennypilot.dto.response.ExpenseResponseDto;
import com.pennypilot.dto.response.ExpenseSummaryDto;
import com.pennypilot.entity.Category;
import com.pennypilot.entity.Expense;
import com.pennypilot.exception.ResourceNotFoundException;
import com.pennypilot.mapper.ExpenseMapper;
import com.pennypilot.repository.CategoryRepository;
import com.pennypilot.repository.ExpenseRepository;
import com.pennypilot.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;
    private final ExpenseMapper expenseMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponseDto> getExpenses(Long categoryId, LocalDate fromDate, LocalDate toDate) {
        List<Expense> expenses = expenseRepository.findFiltered(categoryId, fromDate, toDate);
        return expenses.stream()
                .map(expenseMapper::toResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseResponseDto getExpenseById(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
        return expenseMapper.toResponseDto(expense);
    }

    @Override
    @Transactional
    public ExpenseResponseDto createExpense(ExpenseRequestDto requestDto) {
        Category category = categoryRepository.findById(requestDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + requestDto.getCategoryId()));

        if (Boolean.FALSE.equals(category.getIsActive())) {
            throw new IllegalArgumentException("Cannot assign expense to an inactive category");
        }

        Expense expense = expenseMapper.toEntity(requestDto);
        expense.setCategory(category);
        Expense saved = expenseRepository.save(expense);
        return expenseMapper.toResponseDto(saved);
    }

    @Override
    @Transactional
    public ExpenseResponseDto updateExpense(Long id, ExpenseRequestDto requestDto) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));

        if (!expense.getCategory().getId().equals(requestDto.getCategoryId())) {
            Category newCategory = categoryRepository.findById(requestDto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + requestDto.getCategoryId()));
            if (Boolean.FALSE.equals(newCategory.getIsActive())) {
                throw new IllegalArgumentException("Cannot assign expense to an inactive category");
            }
            expense.setCategory(newCategory);
        }

        expenseMapper.updateEntityFromDto(requestDto, expense);
        Expense updated = expenseRepository.save(expense);
        return expenseMapper.toResponseDto(updated);
    }

    @Override
    @Transactional
    public void deleteExpense(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
        expenseRepository.delete(expense);
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseSummaryDto getSummary(Long categoryId, LocalDate fromDate, LocalDate toDate) {
        BigDecimal totalAmount = expenseRepository.sumFiltered(categoryId, fromDate, toDate);
        long totalCount = expenseRepository.countFiltered(categoryId, fromDate, toDate);

        return ExpenseSummaryDto.builder()
                .totalAmount(totalAmount != null ? totalAmount : BigDecimal.ZERO)
                .totalCount(totalCount)
                .build();
    }
}
