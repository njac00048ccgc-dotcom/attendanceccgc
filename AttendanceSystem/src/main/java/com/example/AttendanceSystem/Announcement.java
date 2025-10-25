package com.example.AttendanceSystem;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "announcements")
public class Announcement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    @Column(columnDefinition = "TEXT")
    private String content;
    private String author;
    private LocalDateTime timestamp;

    // ADD THIS NEW FIELD
    private Boolean archived;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
        // Set archived to false by default for new announcements
        if (archived == null) {
            archived = false;
        }
    }
}