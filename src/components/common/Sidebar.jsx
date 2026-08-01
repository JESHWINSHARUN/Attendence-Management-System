import React, { useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "@/animations/gsap.config";
import { useAuthStore } from "@/store/authStore";
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, FileText,
  ClipboardCheck, History, UserCheck, LogOut, ChevronRight
} from "lucide-react";

const sidebarLinks = {
  admin: [
    { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/teachers", label: "Teachers", icon: Users },
    { path: "/admin/students", label: "Students", icon: GraduationCap },
    { path: "/admin/classes", label: "Classes", icon: BookOpen },
    { path: "/admin/leaves", label: "Leave Mgmt", icon: FileText },
  ],
  teacher: [
    { path: "/teacher", label: "Dashboard", icon: LayoutDashboard },
    { path: "/teacher/attendance", label: "Mark Attendance", icon: ClipboardCheck },
    { path: "/teacher/records", label: "Student Records", icon: UserCheck },
    { path: "/teacher/manage", label: "Manage Attendance", icon: History },
  ],
  student: [
    { path: "/student", label: "Dashboard", icon: LayoutDashboard },
    { path: "/student/attendance", label: "Attendance", icon: ClipboardCheck },
    { path: "/student/leave", label: "Leave / OD", icon: FileText },
  ],
};

const roleColors = {
  admin: { bg: "bg-indigo-500/10", text: "text-indigo-400", border: "border-indigo-500", active: "bg-indigo-500/20" },
  teacher: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500", active: "bg-emerald-500/20" },
  student: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500", active: "bg-amber-500/20" },
};

const Sidebar = ({ role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, profile } = useAuthStore();
  const sidebarRef = useRef(null);
  const links = sidebarLinks[role] || [];
  const colors = roleColors[role] || roleColors.admin;

  useEffect(() => {
    gsap.fromTo(sidebarRef.current,
      { x: -80, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
    );
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside ref={sidebarRef} className="w-64 min-h-screen bg-[#0d0d1a] border-r border-white/5 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <h2 className="text-xl font-display font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          AMS
        </h2>
        <p className="text-xs text-gray-500 mt-1 capitalize">{role} Panel</p>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? `${colors.active} ${colors.text} border-l-2 ${colors.border}`
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <link.icon size={20} />
              <span className="font-medium text-sm">{link.label}</span>
              {isActive && <ChevronRight size={16} className="ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* User / Logout */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className={`w-9 h-9 rounded-full ${colors.bg} flex items-center justify-center ${colors.text} font-bold text-sm`}>
            {profile?.name?.charAt(0)?.toUpperCase() || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{profile?.name || "User"}</p>
            <p className="text-xs text-gray-500 capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-sm"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
