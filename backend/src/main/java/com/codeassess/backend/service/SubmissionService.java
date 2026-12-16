package com.codeassess.backend.service;

import com.codeassess.backend.entity.TestCase;
import com.codeassess.backend.entity.Submission;
import com.codeassess.backend.entity.User;
import com.codeassess.backend.entity.Question;

import com.codeassess.backend.repository.TestCaseRepository;
import com.codeassess.backend.repository.SubmissionRepository;
import com.codeassess.backend.repository.UserRepository;
import com.codeassess.backend.repository.QuestionRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class SubmissionService {

    private final TestCaseRepository testCaseRepository;
    private final CodeExecutionService codeExecutionService;
    private final SubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;

    public SubmissionService(
            TestCaseRepository testCaseRepository,
            CodeExecutionService codeExecutionService,
            SubmissionRepository submissionRepository,
            UserRepository userRepository,
            QuestionRepository questionRepository) {

        this.testCaseRepository = testCaseRepository;
        this.codeExecutionService = codeExecutionService;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
    }

    public Map<String, Object> submitCode(
            Long questionId,
            String sourceCode,
            String email) {

        List<TestCase> testCases =
                testCaseRepository.findByQuestionId(questionId);

        int passed = 0;
        int total = testCases.size();

        for (TestCase testCase : testCases) {

            Map<String, Object> result =
                    codeExecutionService.runCode(
                            sourceCode,
                            testCase.getInput()
                    );

            String status = "Unknown";

            if (result.get("status") instanceof Map<?, ?> statusMap) {
                status = String.valueOf(
                        statusMap.get("description")
                );
            }

            String actual = result.get("stdout") == null
                    ? ""
                    : result.get("stdout").toString().trim();

            String expected = testCase.getExpectedOutput() == null
                    ? ""
                    : testCase.getExpectedOutput().trim();

            if ("Accepted".equals(status) && actual.equals(expected)) {
                passed++;
            } else {
                break;
            }
        }

        String verdict = total > 0 && passed == total
                ? "Accepted"
                : "Wrong Answer";

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        Submission submission = new Submission();

        submission.setUser(user);
        submission.setQuestion(question);
        submission.setVerdict(verdict);
        submission.setPassed(passed);
        submission.setTotal(total);

        submissionRepository.save(submission);

        Map<String, Object> response = new HashMap<>();

        response.put("passed", passed);
        response.put("total", total);
        response.put("verdict", verdict);

        return response;
    }
}