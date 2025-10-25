package com.example.AttendanceSystem;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/evaluations")
@CrossOrigin(origins = "*")
public class EvaluationController {

    @Autowired
    private EvaluationRepository evaluationRepository;

    @PostMapping
    public ResponseEntity<?> createEvaluation(@RequestBody Evaluation newEvaluation) {
        evaluationRepository.save(newEvaluation);
        return ResponseEntity.ok(Map.of("success", true, "message", "Evaluation created successfully."));
    }

    @GetMapping
    public List<Evaluation> getEvaluations(@RequestParam String program, @RequestParam String section) {
        // This will fetch evaluations specific to a program/section OR general evaluations sent to all
        return evaluationRepository.findByTargetProgramAndTargetSectionOrTargetProgramIsNullAndTargetSectionIsNull(program, section);
    }
}
