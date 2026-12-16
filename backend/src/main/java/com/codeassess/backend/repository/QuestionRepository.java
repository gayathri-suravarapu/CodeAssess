package com.codeassess.backend.repository;

import com.codeassess.backend.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    boolean existsByTitleIgnoreCase(String title);
}