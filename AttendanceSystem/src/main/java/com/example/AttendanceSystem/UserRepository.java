package com.example.AttendanceSystem;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    List<User> findByProgram(String program);
    List<User> findByProgramAndSection(String program, String section);

    // ADD THIS NEW METHOD FOR SEARCHING USERS
    List<User> findByNameContainingIgnoreCaseOrUsernameContainingIgnoreCase(String name, String username);
}