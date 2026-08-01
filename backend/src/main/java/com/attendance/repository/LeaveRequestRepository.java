package com.attendance.repository;

import com.attendance.model.LeaveRequest;
import com.attendance.model.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, UUID> {
    List<LeaveRequest> findByStudentIdOrderBySubmittedAtDesc(UUID studentId);
    List<LeaveRequest> findByStatusOrderBySubmittedAtDesc(LeaveStatus status);
    List<LeaveRequest> findAllByOrderBySubmittedAtDesc();
}
