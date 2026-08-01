package com.attendance.controller;

import com.attendance.dto.AttendanceRecordDto;
import com.attendance.model.Attendance;
import com.attendance.model.AttendanceStatus;
import com.attendance.service.AttendanceService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping
    public ResponseEntity<List<Attendance>> getAttendance(
            @RequestParam UUID classId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(attendanceService.getAttendance(classId, date));
    }

    @PostMapping
    public ResponseEntity<List<Attendance>> markAttendance(@RequestBody List<AttendanceRecordDto> records) {
        return ResponseEntity.ok(attendanceService.markAttendance(records));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Attendance> updateStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        AttendanceStatus status = AttendanceStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(attendanceService.updateStatus(id, status));
    }

    @GetMapping("/summary/daily")
    public ResponseEntity<Map<String, Object>> getDailySummary(
            @RequestParam UUID classId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(attendanceService.getClassDailySummary(classId, date));
    }

    @GetMapping("/summary/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getStudentSummary(@PathVariable UUID studentId) {
        return ResponseEntity.ok(attendanceService.getStudentAttendanceSummary(studentId));
    }
}
