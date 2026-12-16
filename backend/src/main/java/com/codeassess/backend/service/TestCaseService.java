package com.codeassess.backend.service;

import com.codeassess.backend.entity.TestCase;
import com.codeassess.backend.repository.TestCaseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TestCaseService {

    private final TestCaseRepository testCaseRepository;

    public TestCaseService(TestCaseRepository testCaseRepository) {
        this.testCaseRepository = testCaseRepository;
    }

    // Get only public test cases
    public List<TestCase> getPublicTestCases(Long questionId) {
        return testCaseRepository.findByQuestionIdAndHiddenFalse(questionId);
    }

    // Add one test case
    public TestCase addTestCase(TestCase testCase) {
        return testCaseRepository.save(testCase);
    }

    // Add multiple test cases
    public List<TestCase> addAllTestCases(List<TestCase> testCases) {
        return testCaseRepository.saveAll(testCases);
    }
}