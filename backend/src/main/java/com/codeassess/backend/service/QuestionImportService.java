package com.codeassess.backend.service;

import com.codeassess.backend.entity.Question;
import com.codeassess.backend.entity.TestCase;
import com.codeassess.backend.repository.QuestionRepository;
import com.codeassess.backend.repository.TestCaseRepository;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.util.List;
import java.util.Map;

@Service
public class QuestionImportService {

    private final QuestionRepository questionRepository;
    private final TestCaseRepository testCaseRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public QuestionImportService(
            QuestionRepository questionRepository,
            TestCaseRepository testCaseRepository) {

        this.questionRepository = questionRepository;
        this.testCaseRepository = testCaseRepository;
    }

    @Transactional
    public String importQuestions() throws Exception {

        InputStream inputStream =
                new ClassPathResource("questions.json").getInputStream();

        List<Map<String, Object>> questions =
                objectMapper.readValue(
                        inputStream,
                        new TypeReference<List<Map<String, Object>>>() {}
                );

        int importedCount = 0;
        int skippedCount = 0;

        for (Map<String, Object> data : questions) {

            String title = (String) data.get("title");

            if (questionRepository.existsByTitleIgnoreCase(title)) {
                skippedCount++;
                continue;
            }

            Question question = new Question();

            question.setTitle(title);
            question.setDescription((String) data.get("description"));
            question.setDifficulty((String) data.get("difficulty"));
            question.setTopic((String) data.get("topic"));
            question.setInputFormat((String) data.get("inputFormat"));
            question.setOutputFormat((String) data.get("outputFormat"));
            question.setConstraints((String) data.get("constraints"));
            question.setSampleInput((String) data.get("sampleInput"));
            question.setSampleOutput((String) data.get("sampleOutput"));
            question.setExplanation((String) data.get("explanation"));

            question = questionRepository.save(question);

            List<Map<String, Object>> testCases =
                    (List<Map<String, Object>>) data.get("testCases");

            if (testCases != null) {
                for (Map<String, Object> testData : testCases) {

                    TestCase testCase = new TestCase();

                    testCase.setQuestion(question);
                    testCase.setInput((String) testData.get("input"));
                    testCase.setExpectedOutput(
                            (String) testData.get("expectedOutput")
                    );
                    testCase.setHidden(
                            Boolean.TRUE.equals(testData.get("hidden"))
                    );

                    testCaseRepository.save(testCase);
                }
            }

            importedCount++;
        }

        return importedCount + " questions imported successfully! "
                + skippedCount + " existing questions skipped.";
    }
}