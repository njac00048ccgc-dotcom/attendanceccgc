package com.example.AttendanceSystem;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "users")
public class User {
    @Id
    private String username;
    private String name;
    private String password;
    private String email;
    private String role;
    private String contact;
    private String program;
    private String section;
    private String sex;

    // ADD THIS NEW FIELD
    private String department;
}