package com.codeassess.backend.controller;

import com.codeassess.backend.entity.TestCase;
import com.codeassess.backend.service.TestCaseService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/testcases")
@CrossOrigin(origins = "http://localhost:5173")
public class TestCaseController {

    private final TestCaseService testCaseService;

    public TestCaseController(TestCaseService testCaseService) {
        this.testCaseService = testCaseService;
    }

    // Get only public test cases
    @GetMapping("/{questionId}")
    public List<TestCase> getTestCases(@PathVariable Long questionId) {
        return testCaseService.getPublicTestCases(questionId);
    }

    // Add one test case
    @PostMapping
    public TestCase addTestCase(@RequestBody TestCase testCase) {
        return testCaseService.addTestCase(testCase);
    }

    // Add multiple test cases
    @PostMapping("/bulk")
    public List<TestCase> addAllTestCases(
            @RequestBody List<TestCase> testCases) {
        return testCaseService.addAllTestCases(testCases);
    }
}