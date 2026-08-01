package com.attendance.controller;

import com.attendance.model.ClassEntity;
import com.attendance.model.ClassTeacherAssignment;
import com.attendance.model.User;
import com.attendance.repository.ClassRepository;
import com.attendance.repository.ClassTeacherAssignmentRepository;
import com.attendance.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/assignments")
public class ClassTeacherAssignmentController {

    private final ClassTeacherAssignmentRepository assignmentRepository;
    private final ClassRepository classRepository;
    private final UserRepository userRepository;

    public ClassTeacherAssignmentController(ClassTeacherAssignmentRepository assignmentRepository,
                                           ClassRepository classRepository, UserRepository userRepository) {
        this.assignmentRepository = assignmentRepository;
        this.classRepository = classRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<ClassTeacherAssignment>> getAssignments(@RequestParam(required = false) UUID teacherId) {
        if (teacherId != null) {
            return ResponseEntity.ok(assignmentRepository.findByTeacherId(teacherId));
        }
        return ResponseEntity.ok(assignmentRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<ClassTeacherAssignment> createAssignment(@RequestBody Map<String, String> body) {
        UUID classId = UUID.fromString(body.get("classId"));
        UUID teacherId = UUID.fromString(body.get("teacherId"));
        String subject = body.get("subject");

        ClassEntity classEntity = classRepository.findById(classId)
                .orElseThrow(() -> new RuntimeException("Class not found"));
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        ClassTeacherAssignment assignment = ClassTeacherAssignment.builder()
                .classEntity(classEntity)
                .teacher(teacher)
                .subject(subject)
                .build();

        return ResponseEntity.ok(assignmentRepository.save(assignment));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAssignment(@PathVariable UUID id) {
        assignmentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
