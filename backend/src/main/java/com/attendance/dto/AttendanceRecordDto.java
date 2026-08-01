package com.attendance.dto;

import com.attendance.model.AttendanceStatus;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class AttendanceRecordDto {
    private UUID id;
    private UUID studentId;
    private UUID classId;
    private LocalDate date;
    private AttendanceStatus status;
    private UUID markedBy;
}
