package com.attendance.controller;

import com.attendance.model.Role;
import com.attendance.model.User;
import com.attendance.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/teachers")
public class TeacherController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public TeacherController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public ResponseEntity<List<User>> getTeachers() {
        List<User> teachers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.TEACHER)
                .collect(Collectors.toList());
        return ResponseEntity.ok(teachers);
    }

    @PostMapping
    public ResponseEntity<User> createTeacher(@RequestBody Map<String, String> body) {
        User teacher = User.builder()
                .name(body.get("name"))
                .email(body.get("email"))
                .password(passwordEncoder.encode(body.getOrDefault("password", "teacher123")))
                .role(Role.TEACHER)
                .build();
        return ResponseEntity.ok(userRepository.save(teacher));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTeacher(@PathVariable UUID id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
