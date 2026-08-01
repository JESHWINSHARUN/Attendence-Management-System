package com.attendance.controller;

import com.attendance.model.ClassEntity;
import com.attendance.model.Department;
import com.attendance.repository.ClassRepository;
import com.attendance.repository.DepartmentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ClassAndDepartmentController {

    private final ClassRepository classRepository;
    private final DepartmentRepository departmentRepository;

    public ClassAndDepartmentController(ClassRepository classRepository, DepartmentRepository departmentRepository) {
        this.classRepository = classRepository;
        this.departmentRepository = departmentRepository;
    }

    @GetMapping("/classes")
    public ResponseEntity<List<ClassEntity>> getClasses() {
        return ResponseEntity.ok(classRepository.findAll());
    }

    @GetMapping("/departments")
    public ResponseEntity<List<Department>> getDepartments() {
        return ResponseEntity.ok(departmentRepository.findAll());
    }
}
