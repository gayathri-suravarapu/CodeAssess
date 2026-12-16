package com.codeassess.backend.controller;

import com.codeassess.backend.dto.CodeRunRequest;
import com.codeassess.backend.service.SubmissionService;
import com.codeassess.backend.repository.SubmissionRepository;
import com.codeassess.backend.repository.UserRepository;
import com.codeassess.backend.entity.User;
import com.codeassess.backend.entity.Submission;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.util.Map;
import java.util.HashMap;
import java.util.List;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "http://localhost:5173")
public class SubmissionController {

    private final SubmissionService submissionService;
    private final SubmissionRepository submissionRepository;
    private final UserRepository userRepository;

    public SubmissionController(
            SubmissionService submissionService,
            SubmissionRepository submissionRepository,
            UserRepository userRepository) {

        this.submissionService = submissionService;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/{questionId}")
    public Map<String, Object> submitCode(
            @PathVariable Long questionId,
            @RequestBody CodeRunRequest request,
            Authentication authentication) {

        return submissionService.submitCode(
                questionId,
                request.getSourceCode(),
                authentication.getName()
        );
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats(Authentication authentication) {

        Long userId = getUserId(authentication);

        Map<String, Object> stats = new HashMap<>();

        stats.put("totalSubmissions",
                submissionRepository.countByUserId(userId));

        stats.put("problemsSolved",
                submissionRepository.countSolvedProblems(userId));

        return stats;
    }

    @GetMapping("/solved")
    public List<Long> getSolvedProblems(Authentication authentication) {

        Long userId = getUserId(authentication);

        return submissionRepository.findSolvedQuestionIds(userId);
    }

    @GetMapping("/recent")
    public List<Map<String, Object>> getRecentSubmissions(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        List<Submission> submissions =
                submissionRepository.findTop5ByUserIdOrderBySubmittedAtDesc(userId);

        List<Map<String, Object>> result = new ArrayList<>();

        for (Submission submission : submissions) {

            Map<String, Object> item = new HashMap<>();

            item.put("id", submission.getId());
            item.put("questionTitle", submission.getQuestion().getTitle());
            item.put("verdict", submission.getVerdict());
            item.put("passed", submission.getPassed());
            item.put("total", submission.getTotal());
            item.put("submittedAt", submission.getSubmittedAt());

            result.add(item);
        }

        return result;
    }

    @GetMapping("/leaderboard")
    public List<Map<String, Object>> getLeaderboard() {

        List<Object[]> rows = submissionRepository.findLeaderboard();

        List<Map<String, Object>> result = new ArrayList<>();

        int rank = 1;

        for (Object[] row : rows) {

            Map<String, Object> item = new HashMap<>();

            item.put("rank", rank++);
            item.put("userId", row[0]);
            item.put("fullName", row[1]);
            item.put("problemsSolved", row[2]);
            item.put("totalSubmissions", row[3]);

            result.add(item);
        }

        return result;
    }

    private Long getUserId(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getId();
    }
}