package com.attendance.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class StudentLoginRequest {
    @NotBlank
    private String rollNo;

    @NotBlank
    private String name;

    @NotBlank
    private String gender;

    @NotBlank
    private String email;
}
