package com.attendance.service;

import com.attendance.model.LeaveRequest;
import com.attendance.model.LeaveStatus;
import com.attendance.model.Student;
import com.attendance.repository.LeaveRequestRepository;
import com.attendance.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final StudentRepository studentRepository;

    public LeaveService(LeaveRequestRepository leaveRequestRepository, StudentRepository studentRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.studentRepository = studentRepository;
    }

    public List<LeaveRequest> getLeaves(LeaveStatus status, UUID studentId) {
        if (studentId != null) {
            return leaveRequestRepository.findByStudentIdOrderBySubmittedAtDesc(studentId);
        }
        if (status != null) {
            return leaveRequestRepository.findByStatusOrderBySubmittedAtDesc(status);
        }
        return leaveRequestRepository.findAllByOrderBySubmittedAtDesc();
    }

    public LeaveRequest submitLeave(LeaveRequest leaveRequest) {
        if (leaveRequest.getStudent() != null && leaveRequest.getStudent().getId() != null) {
            Student student = studentRepository.findById(leaveRequest.getStudent().getId())
                    .orElseThrow(() -> new RuntimeException("Student not found"));
            leaveRequest.setStudent(student);
            if (student.getClassEntity() != null) {
                leaveRequest.setClassEntity(student.getClassEntity());
            }
        }
        leaveRequest.setStatus(LeaveStatus.PENDING);
        leaveRequest.setSubmittedAt(LocalDateTime.now());
        return leaveRequestRepository.save(leaveRequest);
    }

    public LeaveRequest updateLeaveStatus(UUID id, LeaveStatus status, UUID reviewerId, String remarks) {
        LeaveRequest leave = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        leave.setStatus(status);
        leave.setReviewedBy(reviewerId);
        leave.setReviewedAt(LocalDateTime.now());
        leave.setAdminRemarks(remarks);
        return leaveRequestRepository.save(leave);
    }
}
