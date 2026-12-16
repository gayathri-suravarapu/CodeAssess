package com.codeassess.backend.service;

import com.codeassess.backend.entity.Question;
import com.codeassess.backend.repository.QuestionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    public QuestionService(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    // Get all questions
    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    // Get one question by ID
    public Question getQuestionById(Long id) {
        return questionRepository.findById(id).orElse(null);
    }

    // Add one question
    public Question addQuestion(Question question) {
        return questionRepository.save(question);
    }

    // Add multiple questions at once
    public List<Question> addAllQuestions(List<Question> questions) {
        return questionRepository.saveAll(questions);
    }

    // Delete a question
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }
}