package com.example.AttendanceSystem;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    // Finds announcements based on their archived status, sorted by time
    List<Announcement> findByArchived(boolean archived, Sort sort);
}