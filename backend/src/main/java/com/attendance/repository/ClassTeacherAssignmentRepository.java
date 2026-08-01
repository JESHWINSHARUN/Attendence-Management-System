package com.attendance.repository;

import com.attendance.model.ClassTeacherAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ClassTeacherAssignmentRepository extends JpaRepository<ClassTeacherAssignment, UUID> {
    List<ClassTeacherAssignment> findByTeacherId(UUID teacherId);
    List<ClassTeacherAssignment> findByClassEntityId(UUID classId);
}
