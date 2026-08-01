import React from 'react';
const Placeholder = ({ name }) => (
    <div className="p-8">
        <h1 className="text-2xl font-display font-bold">{name}</h1>
        <p className="text-gray-400 mt-2">Implementation in progress...</p>
    </div>
);

export const AdminDashboard = () => <Placeholder name="Admin Dashboard" />;
export const ManageTeachers = () => <Placeholder name="Manage Teachers" />;
export const ManageStudents = () => <Placeholder name="Manage Students" />;
export const AssignClasses = () => <Placeholder name="Assign Classes" />;
export const LeaveManagement = () => <Placeholder name="Leave Management" />;

export const TeacherDashboard = () => <Placeholder name="Teacher Dashboard" />;
export const MarkAttendance = () => <Placeholder name="Mark Attendance" />;
export const StudentRecords = () => <Placeholder name="Student Records" />;
export const ManageAttendance = () => <Placeholder name="Manage Attendance" />;

export const StudentDashboard = () => <Placeholder name="Student Dashboard" />;
export const AttendanceView = () => <Placeholder name="Attendance View" />;
export const SubmitLeave = () => <Placeholder name="Submit Leave" />;
