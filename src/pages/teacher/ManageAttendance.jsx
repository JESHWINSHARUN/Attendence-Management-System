import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Badge from "@/components/common/Badge";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { formatDate } from "@/utils/formatDate";
import { Save, RotateCcw } from "lucide-react";

const ManageAttendance = () => {
    const { user } = useAuthStore();
    const [classInfo, setClassInfo] = useState(null);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [records, setRecords] = useState([]);
    const [changes, setChanges] = useState({});
    const [loading, setLoading] = useState(false);
    const rowsRef = useRef([]);

    useEffect(() => {
        const now = new Date();
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        setFromDate(weekAgo.toISOString().split("T")[0]);
        setToDate(now.toISOString().split("T")[0]);
    }, []);

    useEffect(() => { if (user) loadClassInfo(); }, [user]);
    useEffect(() => { if (classInfo && fromDate && toDate) loadRecords(); }, [classInfo, fromDate, toDate]);

    useEffect(() => {
        if (rowsRef.current.length > 0) {
            gsap.fromTo(rowsRef.current.filter(Boolean),
                { opacity: 0, x: -15 },
                { opacity: 1, x: 0, duration: 0.3, stagger: 0.03, ease: "power2.out" }
            );
        }
    }, [records]);

    const loadClassInfo = async () => {
        const { data } = await supabase
            .from("class_teacher_assignments").select("classes(id, name, code)").eq("teacher_id", user.id).limit(1);
        if (data?.[0]) setClassInfo(data[0].classes);
    };

    const loadRecords = async () => {
        const { data } = await supabase
            .from("attendance")
            .select("*, students(roll_no, name, gender)")
            .eq("class_id", classInfo.id)
            .gte("date", fromDate)
            .lte("date", toDate)
            .order("date", { ascending: false });
        setRecords(data || []);
        setChanges({});
    };

    const handleStatusChange = (id, newStatus) => {
        setChanges(prev => ({ ...prev, [id]: newStatus }));
        // Flash animation
        const row = rowsRef.current.find(el => el?.dataset?.id === id);
        if (row) gsap.fromTo(row, { backgroundColor: "rgba(99,102,241,0.1)" }, { backgroundColor: "transparent", duration: 0.6 });
    };

    const handleSave = async () => {
        setLoading(true);
        const updates = Object.entries(changes).map(([id, status]) =>
            supabase.from("attendance").update({ status }).eq("id", id)
        );
        await Promise.all(updates);
        setChanges({});
        loadRecords();
        setLoading(false);
    };

    const bulkAction = (status) => {
        const newChanges = {};
        records.forEach(r => { newChanges[r.id] = status; });
        setChanges(newChanges);
    };

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="teacher" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Manage Attendance" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-400">From:</label>
                            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none" />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-400">To:</label>
                            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm focus:outline-none" />
                        </div>
                        <div className="flex gap-2 ml-auto">
                            <button onClick={() => bulkAction("present")} className="px-4 py-2 rounded-lg bg-green-500/10 text-green-400 text-sm hover:bg-green-500/20 transition-all">All Present</button>
                            <button onClick={() => bulkAction("absent")} className="px-4 py-2 rounded-lg bg-red-500/10 text-red-400 text-sm hover:bg-red-500/20 transition-all">All Absent</button>
                            <button onClick={loadRecords} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 transition-all"><RotateCcw size={18} /></button>
                        </div>
                    </div>

                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Date</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Roll No</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Name</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Gender</th>
                                        <th className="text-center py-4 px-4 text-gray-400 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map((r, i) => (
                                        <tr key={r.id} ref={el => { rowsRef.current[i] = el; if (el) el.dataset.id = r.id; }} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                            <td className="py-3 px-4 text-gray-400">{formatDate(r.date)}</td>
                                            <td className="py-3 px-4 font-mono text-emerald-400">{r.students?.roll_no}</td>
                                            <td className="py-3 px-4">{r.students?.name}</td>
                                            <td className="py-3 px-4"><Badge variant={r.students?.gender}>{r.students?.gender}</Badge></td>
                                            <td className="py-3 px-4">
                                                <div className="flex justify-center">
                                                    <select
                                                        value={changes[r.id] || r.status}
                                                        onChange={e => handleStatusChange(r.id, e.target.value)}
                                                        className={`rounded-lg py-1.5 px-3 text-sm font-medium focus:outline-none cursor-pointer ${(changes[r.id] || r.status) === "present" ? "bg-green-500/20 text-green-400" :
                                                                (changes[r.id] || r.status) === "absent" ? "bg-red-500/20 text-red-400" :
                                                                    "bg-blue-500/20 text-blue-400"
                                                            }`}
                                                    >
                                                        <option value="present">Present</option>
                                                        <option value="absent">Absent</option>
                                                        <option value="od">OD</option>
                                                    </select>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {records.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-gray-500">No records found for this date range</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {Object.keys(changes).length > 0 && (
                        <button onClick={handleSave} disabled={loading} className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-all disabled:opacity-50">
                            <Save size={22} /> Save Changes ({Object.keys(changes).length})
                        </button>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ManageAttendance;
