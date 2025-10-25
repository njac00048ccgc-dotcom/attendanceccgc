package com.example.AttendanceSystem;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {
    List<Evaluation> findByTargetProgramAndTargetSection(String program, String section);
    List<Evaluation> findByTargetProgramAndTargetSectionOrTargetProgramIsNullAndTargetSectionIsNull(String program, String section);
}
