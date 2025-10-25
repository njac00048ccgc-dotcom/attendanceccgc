package com.example.AttendanceSystem;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // For development. In production, restrict this to your frontend's URL.
public class ClassAndAttendanceController {

    @Autowired
    private SchoolClassRepository classRepository;
    @Autowired
    private AttendanceLogRepository attendanceRepository;
    @Autowired
    private UserRepository userRepository;
    // --- TINANGGAL ANG ANNOUNCEMENT REPOSITORY DITO ---
    // @Autowired
    // private AnnouncementRepository announcementRepository;

    // Inner DTO for logging attendance
    public static class LogAttendanceRequest {
        public Long classId;
        public String studentUsername;
        public String status;
    }

    // --- TINANGGAL ANG ANNOUNCEMENTREQUEST DITO ---

    @PostMapping("/classes")
    public ResponseEntity<?> createClass(@RequestBody SchoolClass newClass) {
        Optional<User> professorOptional = userRepository.findById(newClass.getProfessorUsername());
        if (professorOptional.isEmpty() || !"PROFESSOR".equals(professorOptional.get().getRole())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Invalid professor account."));
        }
        User professor = professorOptional.get();

        newClass.setDepartment(professor.getDepartment());
        newClass.setIsArchived(false); // New classes are always active

        SchoolClass savedClass = classRepository.save(newClass);
        return ResponseEntity.ok(Map.of("success", true, "class", savedClass));
    }

    @GetMapping("/classes")
    public List<SchoolClass> getClassesByProfessor(@RequestParam String professorUsername) {
        return classRepository.findByProfessorUsername(professorUsername);
    }

    @PatchMapping("/classes/{classId}")
    public ResponseEntity<?> updateClass(@PathVariable Long classId, @RequestBody Map<String, Object> updates) {
        return classRepository.findById(classId).map(schoolClass -> {
            if (updates.containsKey("isArchived")) {
                schoolClass.setIsArchived((Boolean) updates.get("isArchived"));
            }
            classRepository.save(schoolClass);
            return ResponseEntity.ok(Map.of("success", true, "message", "Class updated successfully."));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/classes/{classId}/students")
    public ResponseEntity<?> getStudentsByClass(@PathVariable Long classId) {
        Optional<SchoolClass> classOptional = classRepository.findById(classId);
        if (classOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        SchoolClass schoolClass = classOptional.get();
        List<User> students = userRepository.findByProgramAndSection(schoolClass.getProgram(), schoolClass.getSection());
        return ResponseEntity.ok(students);
    }

    @PostMapping("/attendance/log")
    public ResponseEntity<?> logAttendance(@RequestBody LogAttendanceRequest request) {
        Optional<User> studentOptional = userRepository.findById(request.studentUsername);
        if (studentOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Student not found."));
        }
        Optional<SchoolClass> classOptional = classRepository.findById(request.classId);
        if (classOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Class not found."));
        }

        User student = studentOptional.get();
        SchoolClass schoolClass = classOptional.get();

        LocalDate classDate = schoolClass.getClassDate();
        LocalDateTime startOfDay = classDate.atStartOfDay();
        LocalDateTime endOfDay = classDate.atTime(LocalTime.MAX);

        boolean alreadyAttended = attendanceRepository.existsByClassIdAndStudentUsernameAndTimestampBetween(
                request.classId, request.studentUsername, startOfDay, endOfDay
        );

        if (alreadyAttended) {
            return ResponseEntity.status(409).body(Map.of("success", false, "message", "Attendance already logged for this student today."));
        }

        AttendanceLog newLog = new AttendanceLog();
        newLog.setClassId(request.classId);
        newLog.setStudentUsername(student.getUsername());
        newLog.setStudentName(student.getName());
        newLog.setStudentSection(student.getSection());
        newLog.setStudentProgram(student.getProgram());

        if ("ABSENT".equalsIgnoreCase(request.status)) {
            newLog.setStatus("ABSENT");
            newLog.setTimestamp(LocalDateTime.of(schoolClass.getClassDate(), schoolClass.getEndTime()));
        } else {
            LocalTime now = LocalTime.now();
            LocalTime classStartTime = schoolClass.getStartTime();

            if (classStartTime != null && now.isAfter(classStartTime.plusMinutes(15))) {
                newLog.setStatus("LATE");
            } else {
                newLog.setStatus("PRESENT");
            }
            newLog.setTimestamp(LocalDateTime.now());
        }

        AttendanceLog savedLog = attendanceRepository.save(newLog);
        return ResponseEntity.ok(savedLog);
    }

    @GetMapping("/attendance/logs/{classId}")
    public List<AttendanceLog> getAttendanceLogsForClass(@PathVariable Long classId) {
        return attendanceRepository.findByClassId(classId);
    }

    // --- ANNOUNCEMENT MANAGEMENT ---
    //
    // --- LAHAT NG CODE DITO AY BINURA KO DAHIL NASA ANNOUNCEMENTCONTROLLER.JAVA NA DAPAT ITO ---
    //
}