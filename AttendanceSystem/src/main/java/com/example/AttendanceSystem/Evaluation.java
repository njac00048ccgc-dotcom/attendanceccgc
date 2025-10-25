package com.example.AttendanceSystem;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "evaluations")
public class Evaluation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String evaluationLink;
    private String targetProgram;
    private String targetSection;
    private String createdBy;
}
