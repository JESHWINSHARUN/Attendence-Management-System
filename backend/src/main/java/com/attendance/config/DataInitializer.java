package com.attendance.config;

import com.attendance.model.*;
import com.attendance.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ClassRepository classRepository;
    private final StudentRepository studentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final ClassTeacherAssignmentRepository assignmentRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, DepartmentRepository departmentRepository,
                           ClassRepository classRepository, StudentRepository studentRepository,
                           AttendanceRepository attendanceRepository, LeaveRequestRepository leaveRequestRepository,
                           ClassTeacherAssignmentRepository assignmentRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.classRepository = classRepository;
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.assignmentRepository = assignmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Departments
        Department csDept = getOrCreateDepartment("Computer Science & Engineering", "CS");
        Department itDept = getOrCreateDepartment("Information Technology", "IT");
        Department eceDept = getOrCreateDepartment("Electronics & Communication", "ECE");
        Department meDept = getOrCreateDepartment("Mechanical Engineering", "ME");

        // 2. Classes
        ClassEntity cs101 = getOrCreateClass("B.Tech CS 1st Year", "CS101", csDept);
        ClassEntity cs201 = getOrCreateClass("B.Tech CS 2nd Year", "CS201", csDept);
        ClassEntity it101 = getOrCreateClass("B.Tech IT 1st Year", "IT101", itDept);
        ClassEntity ece101 = getOrCreateClass("B.Tech ECE 1st Year", "ECE101", eceDept);

        // 3. Admin User
        User admin = getOrCreateUser("System Admin", "admin@example.com", "admin123", Role.ADMIN);

        // 4. Multiple Teacher Users
        User teacher1 = getOrCreateUser("John Professor", "teacher@example.com", "teacher123", Role.TEACHER);
        User teacher2 = getOrCreateUser("Dr. Sarah Jenkins", "sarah.jenkins@example.com", "teacher123", Role.TEACHER);
        User teacher3 = getOrCreateUser("Prof. Robert Vance", "robert.vance@example.com", "teacher123", Role.TEACHER);
        User teacher4 = getOrCreateUser("Dr. Emily Watson", "emily.watson@example.com", "teacher123", Role.TEACHER);
        User teacher5 = getOrCreateUser("Prof. Michael Brown", "michael.brown@example.com", "teacher123", Role.TEACHER);

        // 5. Class - Teacher Subject Assignments
        if (assignmentRepository.findAll().isEmpty()) {
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(cs101).teacher(teacher1).subject("Data Structures & Algorithms").build());
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(cs101).teacher(teacher2).subject("Web Architecture & APIs").build());
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(cs101).teacher(teacher4).subject("Software Engineering").build());
            
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(cs201).teacher(teacher1).subject("Advanced Java & Spring Boot").build());
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(cs201).teacher(teacher5).subject("Database Management Systems").build());
            
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(it101).teacher(teacher2).subject("Operating Systems").build());
            assignmentRepository.save(ClassTeacherAssignment.builder().classEntity(ece101).teacher(teacher3).subject("Digital Electronics & Microprocessors").build());
        }

        // 6. Multiple Student Records
        List<Student> students = new ArrayList<>();
        students.add(getOrCreateStudent("CS2026-01", "Alex Smith", "Male", "alex@student.com", "+1 555-0101", "2004-05-14", "123 University Campus, Block A", "Robert Smith", "+1 555-0901", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-02", "Emma Johnson", "Female", "emma.j@student.com", "+1 555-0102", "2004-08-22", "456 Tech Park View, Apt 3B", "David Johnson", "+1 555-0902", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-03", "Liam Williams", "Male", "liam.w@student.com", "+1 555-0103", "2004-03-10", "789 Student Residency, Room 12", "Mark Williams", "+1 555-0903", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-04", "Olivia Brown", "Female", "olivia.b@student.com", "+1 555-0104", "2004-11-05", "101 Green Avenue, Heights", "Charles Brown", "+1 555-0904", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-05", "Noah Jones", "Male", "noah.j@student.com", "+1 555-0105", "2004-01-19", "202 Metro City Boulevard", "Paul Jones", "+1 555-0905", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-06", "Sophia Garcia", "Female", "sophia.g@student.com", "+1 555-0106", "2004-09-30", "303 Sunset Villa Drive", "Carlos Garcia", "+1 555-0906", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-07", "Ethan Miller", "Male", "ethan.m@student.com", "+1 555-0107", "2004-07-12", "404 Oakwood Apartments", "Steven Miller", "+1 555-0907", cs101, csDept));
        students.add(getOrCreateStudent("CS2026-08", "Ava Davis", "Female", "ava.d@student.com", "+1 555-0108", "2004-12-01", "505 Pine Tree Lane", "Richard Davis", "+1 555-0908", cs101, csDept));

        students.add(getOrCreateStudent("CS2025-01", "James Rodriguez", "Male", "james.r@student.com", "+1 555-0109", "2003-04-18", "606 University Colony", "Manuel Rodriguez", "+1 555-0909", cs201, csDept));
        students.add(getOrCreateStudent("CS2025-02", "Isabella Martinez", "Female", "isabella.m@student.com", "+1 555-0110", "2003-06-25", "707 Grand Vista Road", "Jose Martinez", "+1 555-0910", cs201, csDept));
        students.add(getOrCreateStudent("CS2025-03", "Benjamin Hernandez", "Male", "benjamin.h@student.com", "+1 555-0111", "2003-10-14", "808 Central Park East", "Juan Hernandez", "+1 555-0911", cs201, csDept));

        students.add(getOrCreateStudent("IT2026-01", "Mia Lopez", "Female", "mia.l@student.com", "+1 555-0112", "2004-02-14", "909 IT Tech Hub Residences", "Gabriel Lopez", "+1 555-0912", it101, itDept));
        students.add(getOrCreateStudent("IT2026-02", "Lucas Gonzalez", "Male", "lucas.g@student.com", "+1 555-0113", "2004-05-29", "111 Cyber City Apartments", "Antonio Gonzalez", "+1 555-0913", it101, itDept));
        students.add(getOrCreateStudent("IT2026-03", "Charlotte Wilson", "Female", "charlotte.w@student.com", "+1 555-0114", "2004-08-08", "222 Innovation Way", "Edward Wilson", "+1 555-0914", it101, itDept));

        students.add(getOrCreateStudent("ECE2026-01", "Henry Anderson", "Male", "henry.a@student.com", "+1 555-0115", "2004-01-03", "333 Electronics Park", "Thomas Anderson", "+1 555-0915", ece101, eceDept));
        students.add(getOrCreateStudent("ECE2026-02", "Amelia Thomas", "Female", "amelia.t@student.com", "+1 555-0116", "2004-09-17", "444 Circuits Avenue", "George Thomas", "+1 555-0916", ece101, eceDept));

        // 7. Predefined Attendance Records across past 20 days
        LocalDate today = LocalDate.now();
        for (int i = 0; i < 20; i++) {
            LocalDate date = today.minusDays(i);
            for (Student student : students) {
                if (attendanceRepository.findByStudentIdAndClassEntityIdAndDate(
                        student.getId(), student.getClassEntity().getId(), date).isEmpty()) {
                    
                    AttendanceStatus status;
                    int hash = Math.abs((student.getRollNo() + date.toString()).hashCode());
                    
                    // Create realistic attendance distribution based on roll number hash
                    if (hash % 11 == 0) {
                        status = AttendanceStatus.ABSENT;
                    } else if (hash % 13 == 0) {
                        status = AttendanceStatus.LATE;
                    } else if (hash % 19 == 0) {
                        status = AttendanceStatus.EXCUSED;
                    } else {
                        status = AttendanceStatus.PRESENT;
                    }

                    attendanceRepository.save(Attendance.builder()
                            .student(student)
                            .classEntity(student.getClassEntity())
                            .date(date)
                            .status(status)
                            .markedBy(teacher1.getId())
                            .teacher(teacher1)
                            .build());
                }
            }
        }

        // 8. Leave Requests
        if (leaveRequestRepository.findAll().isEmpty()) {
            Student s1 = students.get(0); // Alex Smith
            Student s2 = students.get(1); // Emma Johnson
            Student s3 = students.get(2); // Liam Williams

            leaveRequestRepository.save(LeaveRequest.builder()
                    .student(s1)
                    .classEntity(s1.getClassEntity())
                    .type("Medical")
                    .startDate(today.minusDays(1))
                    .endDate(today.plusDays(1))
                    .reason("High fever and doctor advised rest for 2 days.")
                    .status(LeaveStatus.PENDING)
                    .submittedAt(LocalDateTime.now().minusHours(5))
                    .build());

            leaveRequestRepository.save(LeaveRequest.builder()
                    .student(s2)
                    .classEntity(s2.getClassEntity())
                    .type("Casual")
                    .startDate(today.minusDays(3))
                    .endDate(today.minusDays(2))
                    .reason("Family event out of station.")
                    .status(LeaveStatus.APPROVED)
                    .submittedAt(LocalDateTime.now().minusDays(4))
                    .reviewedBy(admin.getId())
                    .reviewerUser(admin)
                    .reviewedAt(LocalDateTime.now().minusDays(3))
                    .adminRemarks("Approved. Take care.")
                    .build());

            leaveRequestRepository.save(LeaveRequest.builder()
                    .student(s3)
                    .classEntity(s3.getClassEntity())
                    .type("Duty")
                    .startDate(today)
                    .endDate(today.plusDays(2))
                    .reason("Participating in National Hackathon representing university.")
                    .status(LeaveStatus.APPROVED)
                    .submittedAt(LocalDateTime.now().minusDays(1))
                    .reviewedBy(admin.getId())
                    .reviewerUser(admin)
                    .reviewedAt(LocalDateTime.now().minusHours(12))
                    .adminRemarks("Approved for Hackathon Duty leave.")
                    .build());
        }
    }

    private Department getOrCreateDepartment(String name, String code) {
        return departmentRepository.findByCode(code)
                .orElseGet(() -> departmentRepository.save(
                        Department.builder().name(name).code(code).build()
                ));
    }

    private ClassEntity getOrCreateClass(String name, String code, Department department) {
        return classRepository.findByCode(code)
                .orElseGet(() -> classRepository.save(
                        ClassEntity.builder().name(name).code(code).department(department).build()
                ));
    }

    private User getOrCreateUser(String name, String email, String rawPassword, Role role) {
        return userRepository.findByEmail(email)
                .orElseGet(() -> userRepository.save(User.builder()
                        .name(name)
                        .email(email)
                        .password(passwordEncoder.encode(rawPassword))
                        .role(role)
                        .build()));
    }

    private Student getOrCreateStudent(String rollNo, String name, String gender, String email,
                                       String phone, String dob, String address, String guardianName, String guardianPhone,
                                       ClassEntity classEntity, Department department) {
        User studentUser = getOrCreateUser(name, email, "student123", Role.STUDENT);

        Student s = studentRepository.findByRollNo(rollNo)
                .orElseGet(() -> Student.builder()
                        .rollNo(rollNo)
                        .name(name)
                        .gender(gender)
                        .email(email)
                        .build());
        
        s.setName(name);
        s.setGender(gender);
        s.setEmail(email);
        s.setPhone(phone);
        s.setDob(dob);
        s.setAddress(address);
        s.setGuardianName(guardianName);
        s.setGuardianPhone(guardianPhone);
        s.setClassEntity(classEntity);
        s.setDepartment(department);
        s.setUser(studentUser);

        return studentRepository.save(s);
    }
}
