package com.codeassess.backend.config;

import com.codeassess.backend.repository.QuestionRepository;
import com.codeassess.backend.service.QuestionImportService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class QuestionDataInitializer implements CommandLineRunner {

    private final QuestionRepository questionRepository;
    private final QuestionImportService questionImportService;

    public QuestionDataInitializer(
            QuestionRepository questionRepository,
            QuestionImportService questionImportService) {
        this.questionRepository = questionRepository;
        this.questionImportService = questionImportService;
    }

    @Override
    public void run(String... args) throws Exception {

        if (questionRepository.count() == 0) {
            System.out.println("Importing coding questions...");

            String result = questionImportService.importQuestions();

            System.out.println(result);
        } else {
            System.out.println("Questions already exist. Import skipped.");
        }
    }
}