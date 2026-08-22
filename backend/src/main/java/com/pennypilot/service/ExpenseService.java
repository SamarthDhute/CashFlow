package com.pennypilot.service;

import com.pennypilot.dto.request.ExpenseRequestDto;
import com.pennypilot.dto.response.ExpenseResponseDto;
import com.pennypilot.dto.response.ExpenseSummaryDto;

import java.time.LocalDate;
import java.util.List;

public interface ExpenseService {
    List<ExpenseResponseDto> getExpenses(Long categoryId, LocalDate fromDate, LocalDate toDate);
    ExpenseResponseDto getExpenseById(Long id);
    ExpenseResponseDto createExpense(ExpenseRequestDto requestDto);
    ExpenseResponseDto updateExpense(Long id, ExpenseRequestDto requestDto);
    void deleteExpense(Long id);
    ExpenseSummaryDto getSummary(Long categoryId, LocalDate fromDate, LocalDate toDate);
}
