package com.example.AttendanceSystem;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/announcements") // Ito ang base URL
public class AnnouncementController {

    @Autowired
    private AnnouncementRepository announcementRepository;

    // 1. KUNIN ANG ACTIVE (para sa Student Portal)
    @GetMapping("/active")
    public List<Announcement> getActiveAnnouncements() {
        return announcementRepository.findByArchived(false, Sort.by(Sort.Direction.DESC, "timestamp"));
    }

    // 2. KUNIN ANG ARCHIVED (para sa Student Portal)
    @GetMapping("/archived")
    public List<Announcement> getArchivedAnnouncements() {
        return announcementRepository.findByArchived(true, Sort.by(Sort.Direction.DESC, "timestamp"));
    }

    // 3. GUMAWA NG BAGONG ANNOUNCEMENT (para sa Admin Portal)
    @PostMapping
    public ResponseEntity<Announcement> createAnnouncement(@RequestBody Announcement announcement) {
        announcement.setArchived(false); // Laging active kapag bago

        // Kung walang `author` o `content` galing sa admin.html, maglalagay
        // ng default para maiwasan ang error.
        if (announcement.getAuthor() == null) announcement.setAuthor("Admin");
        if (announcement.getTimestamp() == null) announcement.setTimestamp(LocalDateTime.now());

        Announcement savedAnnouncement = announcementRepository.save(announcement);
        return ResponseEntity.ok(savedAnnouncement);
    }

    // 4. I-DELETE ANG ANNOUNCEMENT
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnouncement(@PathVariable Long id) {
        if (!announcementRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        announcementRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // 5. I-TOGGLE ANG ARCHIVE STATUS (ITO ANG AYOS NA CODE)
    // Sinasagot ang: PUT /api/announcements/{id}/toggle-archive
    @PutMapping("/{id}/toggle-archive")
    public ResponseEntity<Announcement> toggleArchiveStatus(@PathVariable Long id) {
        Optional<Announcement> optionalAnnouncement = announcementRepository.findById(id);
        if (optionalAnnouncement.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Announcement announcement = optionalAnnouncement.get();
        // Binaliktad ang status: kung true, naging false; kung false, naging true
        announcement.setArchived(!announcement.getArchived());

        Announcement updatedAnnouncement = announcementRepository.save(announcement);
        return ResponseEntity.ok(updatedAnnouncement); // Ibalik ang nabagong item
    }
}