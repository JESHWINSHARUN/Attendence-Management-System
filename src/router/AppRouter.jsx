import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";

// Auth
import LoginPage from "@/pages/auth/LoginPage";

// Admin
import AdminDashboard from "@/pages/admin/AdminDashboard";
import ManageTeachers from "@/pages/admin/ManageTeachers";
import ManageStudents from "@/pages/admin/ManageStudents";
import AssignClasses from "@/pages/admin/AssignClasses";
import LeaveManagement from "@/pages/admin/LeaveManagement";

// Teacher
import TeacherDashboard from "@/pages/teacher/TeacherDashboard";
import MarkAttendance from "@/pages/teacher/MarkAttendance";
import StudentRecords from "@/pages/teacher/StudentRecords";
import ManageAttendance from "@/pages/teacher/ManageAttendance";

// Student
import StudentDashboard from "@/pages/student/StudentDashboard";
import AttendanceView from "@/pages/student/AttendanceView";
import SubmitLeave from "@/pages/student/SubmitLeave";

const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                {/* Admin Routes */}
                <Route path="/admin" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/admin/teachers" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <ManageTeachers />
                    </ProtectedRoute>
                } />
                <Route path="/admin/students" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <ManageStudents />
                    </ProtectedRoute>
                } />
                <Route path="/admin/classes" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AssignClasses />
                    </ProtectedRoute>
                } />
                <Route path="/admin/leaves" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <LeaveManagement />
                    </ProtectedRoute>
                } />

                {/* Teacher Routes */}
                <Route path="/teacher" element={
                    <ProtectedRoute allowedRoles={['teacher']}>
                        <TeacherDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/teacher/attendance" element={
                    <ProtectedRoute allowedRoles={['teacher']}>
                        <MarkAttendance />
                    </ProtectedRoute>
                } />
                <Route path="/teacher/records" element={
                    <ProtectedRoute allowedRoles={['teacher']}>
                        <StudentRecords />
                    </ProtectedRoute>
                } />
                <Route path="/teacher/manage" element={
                    <ProtectedRoute allowedRoles={['teacher']}>
                        <ManageAttendance />
                    </ProtectedRoute>
                } />

                {/* Student Routes */}
                <Route path="/student" element={
                    <ProtectedRoute allowedRoles={['student']}>
                        <StudentDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/student/attendance" element={
                    <ProtectedRoute allowedRoles={['student']}>
                        <AttendanceView />
                    </ProtectedRoute>
                } />
                <Route path="/student/leave" element={
                    <ProtectedRoute allowedRoles={['student']}>
                        <SubmitLeave />
                    </ProtectedRoute>
                } />

                <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;
