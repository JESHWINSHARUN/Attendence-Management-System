package com.attendance.repository;

import com.attendance.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentRepository extends JpaRepository<Student, UUID> {
    Optional<Student> findByRollNo(String rollNo);
    Optional<Student> findByRollNoAndNameAndGenderAndEmail(String rollNo, String name, String gender, String email);
    List<Student> findByClassEntityIdOrderByRollNoAsc(UUID classId);
    List<Student> findAllByOrderByRollNoAsc();
}
