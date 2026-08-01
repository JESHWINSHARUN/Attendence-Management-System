import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import StatCard from "@/components/common/StatCard";
import Badge from "@/components/common/Badge";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { getToday, formatDate } from "@/utils/formatDate";
import { useRealtimeAttendance } from "@/hooks/useRealtime";
import { Users, UserCheck, UserX, FileText, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router-dom";

const TeacherDashboard = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [classInfo, setClassInfo] = useState(null);
    const [todayStats, setTodayStats] = useState({ present: 0, absent: 0, od: 0, total: 0, boysTotal: 0, girlsTotal: 0 });
    const [trendData, setTrendData] = useState([]);
    const [recentAbsent, setRecentAbsent] = useState([]);
    const [marked, setMarked] = useState(false);
    const summaryRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => { if (user) loadDashboard(); }, [user]);

    useEffect(() => {
        if (summaryRef.current) {
            gsap.fromTo(summaryRef.current,
                { rotationX: 20, opacity: 0, y: 40, transformPerspective: 1000 },
                { rotationX: 0, opacity: 1, y: 0, duration: 0.8, ease: "back.out(1.2)" }
            );
        }
        if (chartRef.current) {
            gsap.fromTo(chartRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.4 });
        }
    }, [classInfo]);

    const loadDashboard = async () => {
        // Get teacher's assigned class
        const { data: assignments } = await supabase
            .from("class_teacher_assignments")
            .select("*, classes(id, name, code)")
            .eq("teacher_id", user.id)
            .limit(1);

        if (!assignments?.length) return;
        const cls = assignments[0].classes;
        setClassInfo({ ...cls, subject: assignments[0].subject });

        // Today's attendance
        const today = getToday();
        const { data: todayAtt } = await supabase
            .from("attendance")
            .select("status, students(gender)")
            .eq("class_id", cls.id)
            .eq("date", today);

        if (todayAtt?.length > 0) {
            setMarked(true);
            const present = todayAtt.filter(a => a.status === "present").length;
            const absent = todayAtt.filter(a => a.status === "absent").length;
            const od = todayAtt.filter(a => a.status === "od").length;
            const boys = todayAtt.filter(a => a.students?.gender === "male").length;
            const girls = todayAtt.filter(a => a.students?.gender === "female").length;
            setTodayStats({ present, absent, od, total: todayAtt.length, boysTotal: boys, girlsTotal: girls });

            // Recent absent
            const { data: absentStudents } = await supabase
                .from("attendance")
                .select("students(name, roll_no)")
                .eq("class_id", cls.id)
                .eq("date", today)
                .eq("status", "absent");
            setRecentAbsent(absentStudents?.map(a => a.students) || []);
        }

        // 14-day trend
        const dates = Array.from({ length: 14 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (13 - i));
            return d.toISOString().split("T")[0];
        });

        const { data: trendAtt } = await supabase
            .from("attendance")
            .select("date, status")
            .eq("class_id", cls.id)
            .gte("date", dates[0])
            .lte("date", dates[dates.length - 1]);

        const trend = dates.map(date => {
            const dayAtt = (trendAtt || []).filter(a => a.date === date);
            const total = dayAtt.length;
            const present = dayAtt.filter(a => a.status === "present").length;
            return { date: date.slice(5), present, total, percentage: total > 0 ? Math.round((present / total) * 100) : 0 };
        });
        setTrendData(trend);
    };

    useRealtimeAttendance(classInfo?.id, () => loadDashboard());

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="teacher" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Teacher Dashboard" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    {classInfo ? (
                        <>
                            {/* Class Summary Card */}
                            <div ref={summaryRef} className="glass-card p-6 border-emerald-500/20">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-2xl font-display font-bold">{classInfo.name}</h2>
                                        <p className="text-gray-400 text-sm">{classInfo.subject} · {classInfo.code}</p>
                                    </div>
                                    {marked ? (
                                        <Badge variant="approved">✓ Marked Today</Badge>
                                    ) : (
                                        <button onClick={() => navigate("/teacher/attendance")} className="bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 rounded-xl font-medium text-sm hover:scale-[1.02] transition-all">
                                            Mark Attendance
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-blue-500/10 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-display font-bold text-blue-400">{todayStats.boysTotal}</p>
                                        <p className="text-xs text-gray-400 mt-1">Boys</p>
                                    </div>
                                    <div className="bg-pink-500/10 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-display font-bold text-pink-400">{todayStats.girlsTotal}</p>
                                        <p className="text-xs text-gray-400 mt-1">Girls</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <p className="text-2xl font-display font-bold">{todayStats.total}</p>
                                        <p className="text-xs text-gray-400 mt-1">Total</p>
                                    </div>
                                </div>
                            </div>

                            {/* Stat Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <StatCard icon={UserCheck} label="Present Today" value={todayStats.present} color="emerald" delay={0} />
                                <StatCard icon={UserX} label="Absent Today" value={todayStats.absent} color="red" delay={0.1} />
                                <StatCard icon={FileText} label="OD Today" value={todayStats.od} color="blue" delay={0.2} />
                            </div>

                            {/* Attendance Trend */}
                            <div ref={chartRef} className="glass-card p-6">
                                <h3 className="font-display font-bold text-lg mb-4">Attendance Trend (14 Days)</h3>
                                <ResponsiveContainer width="100%" height={260}>
                                    <LineChart data={trendData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                                        <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
                                        <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }} />
                                        <Line type="monotone" dataKey="percentage" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} name="Attendance %" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Recent Absent */}
                            {recentAbsent.length > 0 && (
                                <div className="glass-card p-6">
                                    <h3 className="font-display font-bold text-lg mb-4">Absent Today</h3>
                                    <div className="space-y-2">
                                        {recentAbsent.map((s, i) => (
                                            <div key={i} className="flex items-center gap-3 bg-red-500/5 rounded-xl px-4 py-3">
                                                <span className="font-mono text-red-400 text-sm">{s.roll_no}</span>
                                                <span className="text-sm">{s.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-64 text-gray-500">
                            No class assigned yet. Contact admin.
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default TeacherDashboard;
