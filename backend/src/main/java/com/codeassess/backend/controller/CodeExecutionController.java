package com.codeassess.backend.controller;

import com.codeassess.backend.dto.CodeRunRequest;
import com.codeassess.backend.service.CodeExecutionService;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/code")
@CrossOrigin(origins = "http://localhost:5173")
public class CodeExecutionController {

    private final CodeExecutionService codeExecutionService;

    public CodeExecutionController(
            CodeExecutionService codeExecutionService) {
        this.codeExecutionService = codeExecutionService;
    }

    @PostMapping("/run")
    public Map<String, Object> runCode(
            @RequestBody CodeRunRequest request) {

        return codeExecutionService.runCode(
                request.getSourceCode(),
                request.getStdin()
        );
    }
}