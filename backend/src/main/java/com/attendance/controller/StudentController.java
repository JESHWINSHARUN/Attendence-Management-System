package com.attendance.controller;

import com.attendance.model.ClassEntity;
import com.attendance.model.Department;
import com.attendance.model.Student;
import com.attendance.repository.ClassRepository;
import com.attendance.repository.DepartmentRepository;
import com.attendance.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;
    private final ClassRepository classRepository;
    private final DepartmentRepository departmentRepository;

    public StudentController(StudentService studentService, ClassRepository classRepository, DepartmentRepository departmentRepository) {
        this.studentService = studentService;
        this.classRepository = classRepository;
        this.departmentRepository = departmentRepository;
    }

    @GetMapping
    public ResponseEntity<List<Student>> getStudents(@RequestParam(required = false) UUID classId) {
        return ResponseEntity.ok(studentService.getAllStudents(classId));
    }

    @PostMapping
    public ResponseEntity<Student> addStudent(@RequestBody Map<String, Object> payload) {
        Student student = mapPayloadToStudent(payload);
        return ResponseEntity.ok(studentService.addStudent(student));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable UUID id, @RequestBody Map<String, Object> payload) {
        Student studentDetails = mapPayloadToStudent(payload);
        return ResponseEntity.ok(studentService.updateStudent(id, studentDetails));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable UUID id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    private Student mapPayloadToStudent(Map<String, Object> payload) {
        Student.StudentBuilder builder = Student.builder();

        String rollNo = (String) payload.getOrDefault("roll_no", payload.get("rollNo"));
        String name = (String) payload.get("name");
        String email = (String) payload.get("email");
        String gender = (String) payload.get("gender");
        String phone = (String) payload.get("phone");
        String dob = (String) payload.get("dob");
        String address = (String) payload.get("address");
        String guardianName = (String) payload.getOrDefault("guardian_name", payload.get("guardianName"));
        String guardianPhone = (String) payload.getOrDefault("guardian_phone", payload.get("guardianPhone"));

        builder.rollNo(rollNo)
               .name(name)
               .email(email)
               .gender(gender)
               .phone(phone)
               .dob(dob)
               .address(address)
               .guardianName(guardianName)
               .guardianPhone(guardianPhone);

        String classIdStr = (String) payload.getOrDefault("class_id", payload.get("classId"));
        if (classIdStr != null && !classIdStr.isBlank()) {
            ClassEntity classEntity = classRepository.findById(UUID.fromString(classIdStr)).orElse(null);
            builder.classEntity(classEntity);
        }

        String deptIdStr = (String) payload.getOrDefault("department_id", payload.get("departmentId"));
        if (deptIdStr != null && !deptIdStr.isBlank()) {
            Department department = departmentRepository.findById(UUID.fromString(deptIdStr)).orElse(null);
            builder.department(department);
        }

        return builder.build();
    }
}
