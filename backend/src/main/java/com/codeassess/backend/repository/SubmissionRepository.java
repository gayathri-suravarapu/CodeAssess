package com.codeassess.backend.repository;

import com.codeassess.backend.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    long countByUserId(Long userId);

    long countByUserIdAndVerdict(Long userId, String verdict);

    boolean existsByUserIdAndQuestionIdAndVerdict(
            Long userId,
            Long questionId,
            String verdict
    );

    @Query("SELECT DISTINCT s.question.id FROM Submission s " +
           "WHERE s.user.id = :userId AND s.verdict = 'Accepted'")
    List<Long> findSolvedQuestionIds(@Param("userId") Long userId);

    @Query("SELECT COUNT(DISTINCT s.question.id) FROM Submission s " +
           "WHERE s.user.id = :userId AND s.verdict = 'Accepted'")
    long countSolvedProblems(@Param("userId") Long userId);

    List<Submission> findTop5ByUserIdOrderBySubmittedAtDesc(Long userId);

    @Query("SELECT u.id, u.fullName, " +
           "COUNT(DISTINCT CASE WHEN s.verdict = 'Accepted' " +
           "THEN s.question.id ELSE NULL END), " +
           "COUNT(s.id) " +
           "FROM User u LEFT JOIN Submission s ON s.user.id = u.id " +
           "GROUP BY u.id, u.fullName " +
           "ORDER BY COUNT(DISTINCT CASE WHEN s.verdict = 'Accepted' " +
           "THEN s.question.id ELSE NULL END) DESC")
    List<Object[]> findLeaderboard();
}