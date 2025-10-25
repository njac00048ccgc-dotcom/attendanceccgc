package com.example.AttendanceSystem;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AttendanceLogRepository extends JpaRepository<AttendanceLog, Long> {

    /**
     * This method checks if a student has already been logged for a specific class on the current day.
     * This is the key to preventing duplicate attendance.
     * @param classId The ID of the class.
     * @param studentUsername The username of the student.
     * @param start The start of the day (e.g., midnight).
     * @param end The end of the day (e.g., 11:59 PM).
     * @return true if an attendance record already exists, false otherwise.
     */
    boolean existsByClassIdAndStudentUsernameAndTimestampBetween(Long classId, String studentUsername, LocalDateTime start, LocalDateTime end);

    /**
     * This method finds all attendance logs for a specific class.
     * This is used to display the list of attendees on the scanner page.
     * @param classId The ID of the class.
     * @return A list of all attendance logs for that class.
     */
    List<AttendanceLog> findByClassId(Long classId);
    // Idagdag ang method na ito sa loob ng inyong AttendanceLogRepository
    List<AttendanceLog> findByClassIdIn(List<Long> classIds);
}

