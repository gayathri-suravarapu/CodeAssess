package com.codeassess.backend.controller;

import com.codeassess.backend.service.QuestionImportService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/import")
@CrossOrigin(origins = "http://localhost:5173")
public class QuestionImportController {

    private final QuestionImportService questionImportService;

    public QuestionImportController(
            QuestionImportService questionImportService) {
        this.questionImportService = questionImportService;
    }

    @PostMapping("/questions")
    public String importQuestions() throws Exception {
        return questionImportService.importQuestions();
    }
}