package com.pennypilot.repository;

import com.pennypilot.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    long countByCategoryId(Long categoryId);

    @Query("SELECT e FROM Expense e WHERE " +
           "(:categoryId IS NULL OR e.category.id = :categoryId) AND " +
           "(:fromDate IS NULL OR e.expenseDate >= :fromDate) AND " +
           "(:toDate IS NULL OR e.expenseDate <= :toDate) " +
           "ORDER BY e.expenseDate DESC, e.id DESC")
    List<Expense> findFiltered(
            @Param("categoryId") Long categoryId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE " +
           "(:categoryId IS NULL OR e.category.id = :categoryId) AND " +
           "(:fromDate IS NULL OR e.expenseDate >= :fromDate) AND " +
           "(:toDate IS NULL OR e.expenseDate <= :toDate)")
    BigDecimal sumFiltered(
            @Param("categoryId") Long categoryId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );

    @Query("SELECT COUNT(e) FROM Expense e WHERE " +
           "(:categoryId IS NULL OR e.category.id = :categoryId) AND " +
           "(:fromDate IS NULL OR e.expenseDate >= :fromDate) AND " +
           "(:toDate IS NULL OR e.expenseDate <= :toDate)")
    long countFiltered(
            @Param("categoryId") Long categoryId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );
}
