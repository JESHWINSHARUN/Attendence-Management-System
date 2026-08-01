package com.attendance.service;

import com.attendance.dto.JwtResponse;
import com.attendance.dto.LoginRequest;
import com.attendance.dto.StudentLoginRequest;
import com.attendance.model.Student;
import com.attendance.model.User;
import com.attendance.repository.StudentRepository;
import com.attendance.repository.UserRepository;
import com.attendance.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final JwtTokenProvider tokenProvider;

    public AuthService(AuthenticationManager authenticationManager, UserRepository userRepository,
                       StudentRepository studentRepository, JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.tokenProvider = tokenProvider;
    }

    public JwtResponse loginUser(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name());

        return JwtResponse.builder()
                .token(token)
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name().toLowerCase())
                .build();
    }

    public JwtResponse loginStudent(StudentLoginRequest request) {
        Student student = studentRepository.findByRollNoAndNameAndGenderAndEmail(
                request.getRollNo(), request.getName(), request.getGender(), request.getEmail()
        ).orElseGet(() -> studentRepository.findByRollNo(request.getRollNo())
                .orElseThrow(() -> new RuntimeException("Invalid student credentials")));

        String token = tokenProvider.generateToken(student.getEmail(), "STUDENT");

        return JwtResponse.builder()
                .token(token)
                .id(student.getId())
                .name(student.getName())
                .email(student.getEmail())
                .role("student")
                .studentProfile(student)
                .build();
    }
}
