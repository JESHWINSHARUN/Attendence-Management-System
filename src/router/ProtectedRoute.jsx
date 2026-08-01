import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";

export const ProtectedRoute = ({ children, allowedRoles }) => {
    const { profile, studentProfile, loading } = useAuthStore();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a14]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    const role = profile?.role || (studentProfile ? "student" : null);

    if (!role) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirect to their respective dashboard if they try to access a restricted route
        const dashboardMap = {
            admin: "/admin",
            teacher: "/teacher",
            student: "/student",
        };
        return <Navigate to={dashboardMap[role] || "/login"} replace />;
    }

    return children;
};
