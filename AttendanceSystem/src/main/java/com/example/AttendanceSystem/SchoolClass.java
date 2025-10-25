package com.example.AttendanceSystem;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Entity
@Table(name = "classes")
public class SchoolClass {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String className;
    private String schedule;
    private String professorUsername;
    private String program;
    private String section;
    private LocalTime startTime;
    private LocalTime endTime;
    private LocalDate classDate;

    // ADD/CONFIRM THESE TWO FIELDS
    private Boolean isArchived;
    private String department;
}