package com.codeassess.backend.repository;

import com.codeassess.backend.entity.TestCase;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestCaseRepository extends JpaRepository<TestCase, Long> {

    List<TestCase> findByQuestionId(Long questionId);

    List<TestCase> findByQuestionIdAndHiddenFalse(Long questionId);
}