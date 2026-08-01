package com.attendance.controller;

import com.attendance.model.LeaveRequest;
import com.attendance.model.LeaveStatus;
import com.attendance.service.LeaveService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @GetMapping
    public ResponseEntity<List<LeaveRequest>> getLeaves(
            @RequestParam(required = false) LeaveStatus status,
            @RequestParam(required = false) UUID studentId) {
        return ResponseEntity.ok(leaveService.getLeaves(status, studentId));
    }

    @PostMapping
    public ResponseEntity<LeaveRequest> submitLeave(@RequestBody LeaveRequest leaveRequest) {
        return ResponseEntity.ok(leaveService.submitLeave(leaveRequest));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<LeaveRequest> updateStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body) {
        LeaveStatus status = LeaveStatus.valueOf(((String) body.get("status")).toUpperCase());
        String remarks = (String) body.getOrDefault("remarks", "");
        UUID reviewerId = body.get("reviewerId") != null ? UUID.fromString((String) body.get("reviewerId")) : null;
        return ResponseEntity.ok(leaveService.updateLeaveStatus(id, status, reviewerId, remarks));
    }
}
