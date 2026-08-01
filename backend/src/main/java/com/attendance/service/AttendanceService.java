package com.attendance.service;

import com.attendance.dto.AttendanceRecordDto;
import com.attendance.model.Attendance;
import com.attendance.model.AttendanceStatus;
import com.attendance.model.ClassEntity;
import com.attendance.model.Student;
import com.attendance.repository.AttendanceRepository;
import com.attendance.repository.ClassRepository;
import com.attendance.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final ClassRepository classRepository;

    public AttendanceService(AttendanceRepository attendanceRepository, StudentRepository studentRepository, ClassRepository classRepository) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.classRepository = classRepository;
    }

    public List<Attendance> getAttendance(UUID classId, LocalDate date) {
        return attendanceRepository.findByClassEntityIdAndDate(classId, date);
    }

    public List<Attendance> markAttendance(List<AttendanceRecordDto> records) {
        List<Attendance> saved = new ArrayList<>();
        for (AttendanceRecordDto record : records) {
            Optional<Attendance> existing = attendanceRepository.findByStudentIdAndClassEntityIdAndDate(
                    record.getStudentId(), record.getClassId(), record.getDate()
            );

            Attendance attendance;
            if (existing.isPresent()) {
                attendance = existing.get();
                attendance.setStatus(record.getStatus());
            } else {
                Student student = studentRepository.findById(record.getStudentId())
                        .orElseThrow(() -> new RuntimeException("Student not found"));
                ClassEntity classEntity = classRepository.findById(record.getClassId())
                        .orElseThrow(() -> new RuntimeException("Class not found"));

                attendance = Attendance.builder()
                        .student(student)
                        .classEntity(classEntity)
                        .date(record.getDate())
                        .status(record.getStatus())
                        .markedBy(record.getMarkedBy())
                        .build();
            }
            saved.add(attendanceRepository.save(attendance));
        }
        return saved;
    }

    public Attendance updateStatus(UUID id, AttendanceStatus status) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance record not found"));
        attendance.setStatus(status);
        return attendanceRepository.save(attendance);
    }

    public Map<String, Object> getClassDailySummary(UUID classId, LocalDate date) {
        long present = attendanceRepository.countByClassEntityIdAndDateAndStatus(classId, date, AttendanceStatus.PRESENT);
        long absent = attendanceRepository.countByClassEntityIdAndDateAndStatus(classId, date, AttendanceStatus.ABSENT);
        long late = attendanceRepository.countByClassEntityIdAndDateAndStatus(classId, date, AttendanceStatus.LATE);
        long excused = attendanceRepository.countByClassEntityIdAndDateAndStatus(classId, date, AttendanceStatus.EXCUSED);

        Map<String, Object> summary = new HashMap<>();
        summary.put("class_id", classId);
        summary.put("date", date);
        summary.put("present_count", present);
        summary.put("absent_count", absent);
        summary.put("late_count", late);
        summary.put("excused_count", excused);
        summary.put("total_students", present + absent + late + excused);
        return summary;
    }

    public Map<String, Object> getStudentAttendanceSummary(UUID studentId) {
        long total = attendanceRepository.countByStudentId(studentId);
        long present = attendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.PRESENT);
        long absent = attendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.ABSENT);
        long late = attendanceRepository.countByStudentIdAndStatus(studentId, AttendanceStatus.LATE);

        double percentage = total > 0 ? ((double) present / total) * 100 : 100.0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("student_id", studentId);
        summary.put("total_classes", total);
        summary.put("present_count", present);
        summary.put("absent_count", absent);
        summary.put("late_count", late);
        summary.put("attendance_percentage", Math.round(percentage * 10.0) / 10.0);
        return summary;
    }
}
