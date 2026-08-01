import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Badge from "@/components/common/Badge";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { formatDate, getDayName } from "@/utils/formatDate";
import { ChevronLeft, ChevronRight, Grid, List } from "lucide-react";

const AttendanceView = () => {
    const { studentProfile } = useAuthStore();
    const [records, setRecords] = useState([]);
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());
    const [viewMode, setViewMode] = useState("calendar");
    const calRef = useRef(null);

    useEffect(() => { if (studentProfile) loadRecords(); }, [studentProfile, month, year]);

    useEffect(() => {
        if (calRef.current) {
            gsap.fromTo(calRef.current,
                { opacity: 0, x: 30 },
                { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }
            );
        }
    }, [month, year, viewMode]);

    const loadRecords = async () => {
        const startDate = new Date(year, month, 1).toISOString().split("T")[0];
        const endDate = new Date(year, month + 1, 0).toISOString().split("T")[0];

        const { data } = await supabase
            .from("attendance")
            .select("date, status, remarks")
            .eq("student_id", studentProfile.id)
            .gte("date", startDate)
            .lte("date", endDate)
            .order("date");
        setRecords(data || []);
    };

    const prevMonth = () => {
        if (month === 0) { setMonth(11); setYear(y => y - 1); }
        else setMonth(m => m - 1);
    };

    const nextMonth = () => {
        if (month === 11) { setMonth(0); setYear(y => y + 1); }
        else setMonth(m => m + 1);
    };

    const monthName = new Date(year, month).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const getStatusForDay = (day) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        return records.find(r => r.date === dateStr);
    };

    const statusColorMap = {
        present: "bg-green-500/20 text-green-400 border-green-500/30",
        absent: "bg-red-500/20 text-red-400 border-red-500/30",
        od: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    };

    const stats = {
        present: records.filter(r => r.status === "present").length,
        absent: records.filter(r => r.status === "absent").length,
        od: records.filter(r => r.status === "od").length,
        total: records.length,
    };

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="student" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Attendance History" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    {/* Controls */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-white/5 transition-all"><ChevronLeft size={20} /></button>
                            <h2 className="text-xl font-display font-bold min-w-[200px] text-center">{monthName}</h2>
                            <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-white/5 transition-all"><ChevronRight size={20} /></button>
                        </div>
                        <div className="flex bg-white/5 rounded-xl p-1 gap-1">
                            <button onClick={() => setViewMode("calendar")} className={`p-2 rounded-lg ${viewMode === "calendar" ? "bg-amber-500/20 text-amber-400" : "text-gray-400"}`}><Grid size={18} /></button>
                            <button onClick={() => setViewMode("table")} className={`p-2 rounded-lg ${viewMode === "table" ? "bg-amber-500/20 text-amber-400" : "text-gray-400"}`}><List size={18} /></button>
                        </div>
                    </div>

                    {/* Month Summary */}
                    <div className="grid grid-cols-4 gap-3">
                        {[
                            { label: "Present", value: stats.present, color: "text-green-400 bg-green-500/10" },
                            { label: "Absent", value: stats.absent, color: "text-red-400 bg-red-500/10" },
                            { label: "OD", value: stats.od, color: "text-blue-400 bg-blue-500/10" },
                            { label: "Percentage", value: stats.total > 0 ? `${Math.round((stats.present / stats.total) * 100)}%` : "—", color: "text-white bg-white/5" },
                        ].map(s => (
                            <div key={s.label} className={`rounded-xl p-3 text-center ${s.color}`}>
                                <p className="text-lg font-bold">{s.value}</p>
                                <p className="text-xs text-gray-400">{s.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Calendar / Table View */}
                    <div ref={calRef} className="glass-card p-6">
                        {viewMode === "calendar" ? (
                            <div>
                                <div className="grid grid-cols-7 gap-1 mb-2">
                                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                                        <div key={d} className="text-center text-xs text-gray-500 py-2">{d}</div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7 gap-1">
                                    {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
                                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                                        const record = getStatusForDay(day);
                                        return (
                                            <div
                                                key={day}
                                                className={`aspect-square rounded-xl flex items-center justify-center text-sm font-medium border transition-all hover:scale-105 ${record ? statusColorMap[record.status] : "bg-white/[0.02] border-white/5 text-gray-600"
                                                    }`}
                                            >
                                                {day}
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-center gap-6 mt-4">
                                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-green-500/40" /><span className="text-xs text-gray-400">Present</span></div>
                                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-red-500/40" /><span className="text-xs text-gray-400">Absent</span></div>
                                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-blue-500/40" /><span className="text-xs text-gray-400">OD</span></div>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left py-3 px-4 text-gray-400">Date</th>
                                        <th className="text-left py-3 px-4 text-gray-400">Day</th>
                                        <th className="text-left py-3 px-4 text-gray-400">Status</th>
                                        <th className="text-left py-3 px-4 text-gray-400">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map((r, i) => (
                                        <tr key={i} className="border-b border-white/5">
                                            <td className="py-3 px-4 text-gray-300">{formatDate(r.date)}</td>
                                            <td className="py-3 px-4 text-gray-400">{getDayName(r.date)}</td>
                                            <td className="py-3 px-4"><Badge variant={r.status}>{r.status}</Badge></td>
                                            <td className="py-3 px-4 text-gray-500">{r.remarks || "—"}</td>
                                        </tr>
                                    ))}
                                    {records.length === 0 && <tr><td colSpan={4} className="text-center py-8 text-gray-500">No records for this month</td></tr>}
                                </tbody>
                            </table>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AttendanceView;
