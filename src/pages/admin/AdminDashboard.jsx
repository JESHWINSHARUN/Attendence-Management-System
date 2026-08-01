import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import StatCard from "@/components/common/StatCard";
import Badge from "@/components/common/Badge";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { getToday, formatDate } from "@/utils/formatDate";
import { Users, GraduationCap, BookOpen, ClipboardCheck, Plus, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ teachers: 0, students: 0, classes: 0, todayPercent: 0 });
    const [chartData, setChartData] = useState([]);
    const [recentLeaves, setRecentLeaves] = useState([]);
    const chartRef = useRef(null);

    useEffect(() => {
        loadDashboard();
    }, []);

    useEffect(() => {
        if (chartRef.current) {
            gsap.fromTo(chartRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.5, ease: "power2.out" });
        }
    }, [chartData]);

    const loadDashboard = async () => {
        const [teacherRes, studentRes, classRes, leaveRes] = await Promise.all([
            supabase.from("teachers").select("id", { count: "exact", head: true }),
            supabase.from("students").select("id", { count: "exact", head: true }),
            supabase.from("classes").select("id", { count: "exact", head: true }),
            supabase.from("leave_requests").select("*, students(name, roll_no), classes(name)").order("submitted_at", { ascending: false }).limit(5),
        ]);

        setStats({
            teachers: teacherRes.count || 0,
            students: studentRes.count || 0,
            classes: classRes.count || 0,
            todayPercent: 0,
        });
        setRecentLeaves(leaveRes.data || []);

        // Fetch class-wise attendance for chart
        const { data: classes } = await supabase.from("classes").select("id, name, code");
        if (classes) {
            const today = getToday();
            const chartPromises = classes.map(async (cls) => {
                const { data: att } = await supabase
                    .from("attendance")
                    .select("status")
                    .eq("class_id", cls.id)
                    .eq("date", today);
                const total = att?.length || 0;
                const present = att?.filter(a => a.status === "present").length || 0;
                return { name: cls.code || cls.name, present, absent: total - present, total };
            });
            const results = await Promise.all(chartPromises);
            setChartData(results.filter(r => r.total > 0));

            // Calculate today's overall attendance
            const totalAll = results.reduce((sum, r) => sum + r.total, 0);
            const presentAll = results.reduce((sum, r) => sum + r.present, 0);
            setStats(prev => ({
                ...prev,
                todayPercent: totalAll > 0 ? Math.round((presentAll / totalAll) * 100) : 0,
            }));
        }
    };

    const quickActions = [
        { label: "Add Student", icon: GraduationCap, path: "/admin/students", color: "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20" },
        { label: "Add Teacher", icon: Users, path: "/admin/teachers", color: "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" },
        { label: "Assign Class", icon: BookOpen, path: "/admin/classes", color: "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20" },
    ];

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="admin" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Admin Dashboard" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard icon={Users} label="Total Teachers" value={stats.teachers} color="emerald" delay={0} />
                        <StatCard icon={GraduationCap} label="Total Students" value={stats.students} color="amber" delay={0.1} />
                        <StatCard icon={BookOpen} label="Total Classes" value={stats.classes} color="blue" delay={0.2} />
                        <StatCard icon={ClipboardCheck} label="Today's Attendance" value={`${stats.todayPercent}%`} color="cyan" delay={0.3} />
                    </div>

                    {/* Chart + Quick Actions Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div ref={chartRef} className="lg:col-span-2 glass-card p-6">
                            <h3 className="font-display font-bold text-lg mb-4">Class-wise Attendance Today</h3>
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                                        <YAxis stroke="#6b7280" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                                            labelStyle={{ color: "#fff" }}
                                        />
                                        <Bar dataKey="present" fill="#22c55e" radius={[6, 6, 0, 0]} name="Present" />
                                        <Bar dataKey="absent" fill="#ef4444" radius={[6, 6, 0, 0]} name="Absent" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-64 flex items-center justify-center text-gray-500">
                                    No attendance data for today yet
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-display font-bold text-lg">Quick Actions</h3>
                            {quickActions.map((action) => (
                                <button
                                    key={action.label}
                                    onClick={() => navigate(action.path)}
                                    className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-200 ${action.color}`}
                                >
                                    <action.icon size={20} />
                                    <span className="font-medium text-sm">{action.label}</span>
                                    <ArrowRight size={16} className="ml-auto opacity-50" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Recent Leave Requests */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-display font-bold text-lg">Recent Leave Requests</h3>
                            <button onClick={() => navigate("/admin/leaves")} className="text-sm text-indigo-400 hover:text-indigo-300 transition-all">
                                View All <ArrowRight size={14} className="inline ml-1" />
                            </button>
                        </div>
                        {recentLeaves.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-white/5">
                                            <th className="text-left py-3 px-4 text-gray-400 font-medium">Student</th>
                                            <th className="text-left py-3 px-4 text-gray-400 font-medium">Type</th>
                                            <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                                            <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentLeaves.map((l) => (
                                            <tr key={l.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                                <td className="py-3 px-4">{l.students?.name || "—"}</td>
                                                <td className="py-3 px-4"><Badge variant={l.type}>{l.type}</Badge></td>
                                                <td className="py-3 px-4 text-gray-400">{formatDate(l.from_date)}</td>
                                                <td className="py-3 px-4"><Badge variant={l.status}>{l.status}</Badge></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-gray-500 text-center py-8">No leave requests yet</p>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
