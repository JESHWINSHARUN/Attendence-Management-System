package com.attendance.service;

import com.attendance.model.Student;
import com.attendance.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getAllStudents(UUID classId) {
        if (classId != null) {
            return studentRepository.findByClassEntityIdOrderByRollNoAsc(classId);
        }
        return studentRepository.findAllByOrderByRollNoAsc();
    }

    public Student addStudent(Student student) {
        return studentRepository.save(student);
    }

    public Student updateStudent(UUID id, Student studentDetails) {
        Student existing = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (studentDetails.getName() != null) existing.setName(studentDetails.getName());
        if (studentDetails.getRollNo() != null) existing.setRollNo(studentDetails.getRollNo());
        if (studentDetails.getGender() != null) existing.setGender(studentDetails.getGender());
        if (studentDetails.getEmail() != null) existing.setEmail(studentDetails.getEmail());
        if (studentDetails.getPhone() != null) existing.setPhone(studentDetails.getPhone());
        if (studentDetails.getDob() != null) existing.setDob(studentDetails.getDob());
        if (studentDetails.getAddress() != null) existing.setAddress(studentDetails.getAddress());
        if (studentDetails.getGuardianName() != null) existing.setGuardianName(studentDetails.getGuardianName());
        if (studentDetails.getGuardianPhone() != null) existing.setGuardianPhone(studentDetails.getGuardianPhone());

        if (studentDetails.getClassEntity() != null) {
            existing.setClassEntity(studentDetails.getClassEntity());
        }
        if (studentDetails.getDepartment() != null) {
            existing.setDepartment(studentDetails.getDepartment());
        }
        return studentRepository.save(existing);
    }

    public void deleteStudent(UUID id) {
        studentRepository.deleteById(id);
    }
}
