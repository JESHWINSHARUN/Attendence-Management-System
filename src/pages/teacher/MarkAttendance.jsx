import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Badge from "@/components/common/Badge";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { getToday } from "@/utils/formatDate";
import { Save, CheckCircle } from "lucide-react";

const statusColors = {
    present: "bg-green-500 text-white",
    absent: "bg-red-500 text-white",
    od: "bg-blue-500 text-white",
};

const MarkAttendance = () => {
    const { user } = useAuthStore();
    const [students, setStudents] = useState([]);
    const [classInfo, setClassInfo] = useState(null);
    const [date, setDate] = useState(getToday());
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const rowsRef = useRef([]);
    const btnRef = useRef(null);

    useEffect(() => { if (user) loadData(); }, [user, date]);

    useEffect(() => {
        if (rowsRef.current.length > 0) {
            gsap.fromTo(rowsRef.current.filter(Boolean),
                { x: -30, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: "power2.out" }
            );
        }
    }, [students]);

    const loadData = async () => {
        const { data: assignments } = await supabase
            .from("class_teacher_assignments")
            .select("*, classes(id, name, code)")
            .eq("teacher_id", user.id)
            .limit(1);

        if (!assignments?.length) return;
        const cls = assignments[0].classes;
        setClassInfo(cls);

        const { data: studentList } = await supabase
            .from("students")
            .select("id, roll_no, name, gender")
            .eq("class_id", cls.id)
            .order("roll_no");
        setStudents(studentList || []);

        // Check existing attendance
        const { data: existing } = await supabase
            .from("attendance")
            .select("*")
            .eq("class_id", cls.id)
            .eq("date", date);

        if (existing?.length > 0) {
            setEditMode(true);
            const map = {};
            existing.forEach(a => { map[a.student_id] = a.status; });
            setAttendance(map);
        } else {
            setEditMode(false);
            const map = {};
            (studentList || []).forEach(s => { map[s.id] = "absent"; });
            setAttendance(map);
        }
        setSaved(false);
    };

    const toggleStatus = (studentId) => {
        const order = ["absent", "present", "od"];
        const current = attendance[studentId] || "absent";
        const next = order[(order.indexOf(current) + 1) % order.length];
        setAttendance(prev => ({ ...prev, [studentId]: next }));
        setSaved(false);
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const records = students.map(s => ({
                student_id: s.id,
                class_id: classInfo.id,
                teacher_id: user.id,
                date,
                status: attendance[s.id] || "absent",
            }));
            const { error } = await supabase
                .from("attendance")
                .upsert(records, { onConflict: "student_id,class_id,date" });
            if (error) throw error;
            setSaved(true);

            if (btnRef.current) {
                gsap.fromTo(btnRef.current, { scale: 1 }, { scale: 1.1, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.inOut" });
            }
        } catch (err) {
            alert(err.message);
        }
        setLoading(false);
    };

    const stats = {
        present: Object.values(attendance).filter(v => v === "present").length,
        absent: Object.values(attendance).filter(v => v === "absent").length,
        od: Object.values(attendance).filter(v => v === "od").length,
    };

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="teacher" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Mark Attendance" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    {classInfo ? (
                        <>
                            {/* Header */}
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-display font-bold">{classInfo.name}</h2>
                                    {editMode && <Badge variant="pending">Edit Mode</Badge>}
                                </div>
                                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
                            </div>

                            {/* Summary Bar */}
                            <div className="flex gap-4">
                                <div className="flex-1 bg-green-500/10 rounded-xl p-3 text-center">
                                    <p className="text-lg font-bold text-green-400">{stats.present}</p>
                                    <p className="text-xs text-gray-400">Present</p>
                                </div>
                                <div className="flex-1 bg-red-500/10 rounded-xl p-3 text-center">
                                    <p className="text-lg font-bold text-red-400">{stats.absent}</p>
                                    <p className="text-xs text-gray-400">Absent</p>
                                </div>
                                <div className="flex-1 bg-blue-500/10 rounded-xl p-3 text-center">
                                    <p className="text-lg font-bold text-blue-400">{stats.od}</p>
                                    <p className="text-xs text-gray-400">OD</p>
                                </div>
                            </div>

                            {/* Student List */}
                            <div className="glass-card overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-white/5">
                                                <th className="text-left py-4 px-6 text-gray-400 font-medium">Roll No</th>
                                                <th className="text-left py-4 px-6 text-gray-400 font-medium">Name</th>
                                                <th className="text-left py-4 px-6 text-gray-400 font-medium">Gender</th>
                                                <th className="text-center py-4 px-6 text-gray-400 font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.map((s, i) => (
                                                <tr key={s.id} ref={el => rowsRef.current[i] = el} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                                    <td className="py-3 px-6 font-mono text-emerald-400">{s.roll_no}</td>
                                                    <td className="py-3 px-6">{s.name}</td>
                                                    <td className="py-3 px-6"><Badge variant={s.gender}>{s.gender}</Badge></td>
                                                    <td className="py-3 px-6">
                                                        <div className="flex justify-center">
                                                            <button
                                                                onClick={() => toggleStatus(s.id)}
                                                                className={`px-5 py-2 rounded-xl font-medium text-sm transition-all duration-200 min-w-[80px] ${statusColors[attendance[s.id] || "absent"]} hover:scale-105`}
                                                            >
                                                                {(attendance[s.id] || "absent").toUpperCase()}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Submit */}
                            <button
                                ref={btnRef}
                                onClick={handleSubmit}
                                disabled={loading || saved}
                                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${saved
                                        ? "bg-green-500/20 text-green-400 border border-green-500/20"
                                        : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:scale-[1.01]"
                                    } disabled:opacity-60`}
                            >
                                {saved ? <><CheckCircle size={22} /> Saved Successfully!</> : loading ? "Saving..." : <><Save size={22} /> Submit Attendance</>}
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-64 text-gray-500">No class assigned. Contact admin.</div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default MarkAttendance;
