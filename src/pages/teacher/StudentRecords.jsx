import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Badge from "@/components/common/Badge";
import ProgressBar from "@/components/common/ProgressBar";
import Modal from "@/components/common/Modal";
import { useAuthStore } from "@/store/authStore";
import { api } from "@/lib/api";
import { gsap } from "@/animations/gsap.config";
import { formatDate, getDayName } from "@/utils/formatDate";
import { Search, Eye } from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";

const StudentRecords = () => {
    const { user } = useAuthStore();
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState("");
    const [filterGender, setFilterGender] = useState("");
    const [viewStudent, setViewStudent] = useState(null);
    const [studentHistory, setStudentHistory] = useState([]);
    const [studentSummary, setStudentSummary] = useState(null);
    const rowsRef = useRef([]);

    useEffect(() => { if (user) loadStudents(); }, [user]);

    useEffect(() => {
        if (rowsRef.current.length > 0) {
            gsap.fromTo(rowsRef.current.filter(Boolean),
                { x: -20, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: "power2.out" }
            );
        }
    }, [students]);

    const loadStudents = async () => {
        try {
            const assignments = await api.get(`/assignments?teacherId=${user.id}`);
            if (!assignments || !assignments.length) return;
            const cls = assignments[0].classEntity;
            if (!cls) return;

            const studentList = await api.get(`/students?classId=${cls.id}`);
            
            // Enrich students with summary stats
            const enriched = await Promise.all((studentList || []).map(async s => {
                const summary = await api.get(`/attendance/summary/student/${s.id}`).catch(() => null);
                return {
                    ...s,
                    total_days: summary?.total_classes || 0,
                    present_count: summary?.present_count || 0,
                    absent_count: summary?.absent_count || 0,
                    od_count: summary?.late_count || 0,
                    attendance_percentage: summary?.attendance_percentage || 100,
                };
            }));

            setStudents(enriched || []);
        } catch (err) {
            console.error("Load student records error:", err);
        }
    };

    const viewHistory = async (student) => {
        setViewStudent(student);
        setStudentSummary(student);
        try {
            const history = await api.get(`/attendance?classId=${student.classEntity?.id}&date=${new Date().toISOString().split("T")[0]}`).catch(() => []);
            setStudentHistory(history || []);
        } catch (err) {
            console.error("View history error:", err);
        }
    };

    const filtered = students.filter(s => {
        const rollNoStr = s.rollNo || s.roll_no || "";
        const matchSearch = !search || s.name?.toLowerCase().includes(search.toLowerCase()) || rollNoStr.toLowerCase().includes(search.toLowerCase());
        const matchGender = !filterGender || s.gender?.toLowerCase() === filterGender.toLowerCase();
        return matchSearch && matchGender;
    });

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="teacher" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Student Records" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or roll no..." className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
                        </div>
                        <select value={filterGender} onChange={e => setFilterGender(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>

                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Roll No</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Name</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Gender</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Total</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Present</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Absent</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Late</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium min-w-[150px]">%</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((s, i) => (
                                        <tr key={s.id} ref={el => rowsRef.current[i] = el} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                            <td className="py-3 px-4 font-mono text-emerald-400">{s.rollNo || s.roll_no}</td>
                                            <td className="py-3 px-4">{s.name}</td>
                                            <td className="py-3 px-4"><Badge variant={s.gender}>{s.gender}</Badge></td>
                                            <td className="py-3 px-4 text-gray-400">{s.total_days}</td>
                                            <td className="py-3 px-4 text-green-400">{s.present_count}</td>
                                            <td className="py-3 px-4 text-red-400">{s.absent_count}</td>
                                            <td className="py-3 px-4 text-blue-400">{s.od_count}</td>
                                            <td className="py-3 px-4"><ProgressBar value={s.present_count} max={s.total_days || 1} /></td>
                                            <td className="py-3 px-4">
                                                <button onClick={() => viewHistory(s)} className="p-2 rounded-lg hover:bg-emerald-500/10 text-emerald-400 transition-all"><Eye size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && <tr><td colSpan={9} className="text-center py-12 text-gray-500">No students found</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>

            <Modal isOpen={!!viewStudent} onClose={() => setViewStudent(null)} title="Student Attendance History" size="lg">
                {viewStudent && studentSummary && (
                    <div className="space-y-6">
                        {/* Student info */}
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold text-xl font-display">
                                {viewStudent.name?.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-lg">{viewStudent.name}</h3>
                                <p className="text-sm text-gray-400">{viewStudent.rollNo || viewStudent.roll_no} · <Badge variant={viewStudent.gender}>{viewStudent.gender}</Badge></p>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="grid grid-cols-5 gap-3 text-center">
                            {[
                                { label: "Total", value: studentSummary.total_days, color: "text-white" },
                                { label: "Present", value: studentSummary.present_count, color: "text-green-400" },
                                { label: "Absent", value: studentSummary.absent_count, color: "text-red-400" },
                                { label: "Late/Excused", value: studentSummary.od_count, color: "text-blue-400" },
                                { label: "Percentage", value: `${studentSummary.attendance_percentage || 0}%`, color: studentSummary.attendance_percentage >= 75 ? "text-green-400" : "text-red-400" },
                            ].map((item) => (
                                <div key={item.label} className="bg-white/5 rounded-xl p-3">
                                    <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                                    <p className="text-xs text-gray-500">{item.label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Circular progress */}
                        <div className="flex justify-center">
                            <ResponsiveContainer width={200} height={200}>
                                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={[{ value: parseFloat(studentSummary.attendance_percentage) || 0, fill: (studentSummary.attendance_percentage || 0) >= 75 ? "#22c55e" : "#ef4444" }]} startAngle={90} endAngle={-270}>
                                    <RadialBar dataKey="value" cornerRadius={10} background={{ fill: "rgba(255,255,255,0.05)" }} />
                                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fill="white" fontSize={24} fontWeight="bold">
                                        {studentSummary.attendance_percentage || 0}%
                                    </text>
                                </RadialBarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default StudentRecords;
