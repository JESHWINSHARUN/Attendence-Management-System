package com.attendance.controller;

import com.attendance.model.Role;
import com.attendance.repository.ClassRepository;
import com.attendance.repository.LeaveRequestRepository;
import com.attendance.repository.StudentRepository;
import com.attendance.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ClassRepository classRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    public DashboardController(UserRepository userRepository, StudentRepository studentRepository,
                               ClassRepository classRepository, LeaveRequestRepository leaveRequestRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.classRepository = classRepository;
        this.leaveRequestRepository = leaveRequestRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long teacherCount = userRepository.findAll().stream().filter(u -> u.getRole() == Role.TEACHER).count();
        long studentCount = studentRepository.count();
        long classCount = classRepository.count();
        long pendingLeaves = leaveRequestRepository.findAll().stream().filter(l -> l.getStatus().name().equals("PENDING")).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("teachers", teacherCount);
        stats.put("students", studentCount);
        stats.put("classes", classCount);
        stats.put("pendingLeaves", pendingLeaves);
        return ResponseEntity.ok(stats);
    }
}
