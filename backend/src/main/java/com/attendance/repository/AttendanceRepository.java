package com.attendance.repository;

import com.attendance.model.Attendance;
import com.attendance.model.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, UUID> {
    List<Attendance> findByClassEntityIdAndDate(UUID classId, LocalDate date);
    Optional<Attendance> findByStudentIdAndClassEntityIdAndDate(UUID studentId, UUID classId, LocalDate date);
    List<Attendance> findByStudentId(UUID studentId);
    long countByClassEntityIdAndDateAndStatus(UUID classId, LocalDate date, AttendanceStatus status);
    long countByStudentIdAndStatus(UUID studentId, AttendanceStatus status);
    long countByStudentId(UUID studentId);
}
