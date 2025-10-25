package com.example.AttendanceSystem;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "attendance_logs")
public class AttendanceLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long classId;
    private String studentUsername;
    private String studentName;
    private String studentSection;
    private String studentProgram;

    // Ito po ang status field na hinahanap ninyo
    private String status; // Magiging "PRESENT" or "LATE"

    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}

