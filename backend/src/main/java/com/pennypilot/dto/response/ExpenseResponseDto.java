package com.pennypilot.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseResponseDto {
    private Long id;
    private String title;
    private BigDecimal amount;
    private CategoryResponseDto category;
    private LocalDate expenseDate;
    private String description;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
