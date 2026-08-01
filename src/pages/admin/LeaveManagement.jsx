import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import StatCard from "@/components/common/StatCard";
import Modal from "@/components/common/Modal";
import Badge from "@/components/common/Badge";
import { useLeaveStore } from "@/store/leaveStore";
import { useAuthStore } from "@/store/authStore";
import { useRealtimeLeaves } from "@/hooks/useRealtime";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { formatDate } from "@/utils/formatDate";
import { FileText, Clock, CheckCircle, XCircle, Eye, Check, X } from "lucide-react";

const LeaveManagement = () => {
    const { leaves, fetchLeaves, updateLeaveStatus } = useLeaveStore();
    const { user } = useAuthStore();
    const [tab, setTab] = useState("all");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterClass, setFilterClass] = useState("");
    const [classes, setClasses] = useState([]);
    const [viewLeave, setViewLeave] = useState(null);
    const [remarks, setRemarks] = useState("");
    const rowsRef = useRef([]);

    useEffect(() => {
        fetchLeaves();
        loadClasses();
    }, []);

    useRealtimeLeaves(() => fetchLeaves());

    useEffect(() => {
        if (rowsRef.current.length > 0) {
            gsap.fromTo(rowsRef.current.filter(Boolean),
                { x: -20, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: "power2.out" }
            );
        }
    }, [leaves, tab]);

    const loadClasses = async () => {
        const { data } = await supabase.from("classes").select("id, name");
        setClasses(data || []);
    };

    const handleApprove = async (id) => {
        await updateLeaveStatus(id, "approved", user?.id, remarks);
        setRemarks("");
    };

    const handleReject = async (id) => {
        await updateLeaveStatus(id, "rejected", user?.id, remarks);
        setRemarks("");
    };

    const filtered = leaves.filter(l => {
        const matchTab = tab === "all" || l.type === tab;
        const matchStatus = !filterStatus || l.status === filterStatus;
        const matchClass = !filterClass || l.class_id === filterClass;
        return matchTab && matchStatus && matchClass;
    });

    const stats = {
        total: leaves.length,
        pending: leaves.filter(l => l.status === "pending").length,
        approved: leaves.filter(l => l.status === "approved").length,
        rejected: leaves.filter(l => l.status === "rejected").length,
    };

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="admin" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Leave Management" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <StatCard icon={FileText} label="Total Requests" value={stats.total} color="indigo" delay={0} />
                        <StatCard icon={Clock} label="Pending" value={stats.pending} color="amber" delay={0.1} />
                        <StatCard icon={CheckCircle} label="Approved" value={stats.approved} color="emerald" delay={0.2} />
                        <StatCard icon={XCircle} label="Rejected" value={stats.rejected} color="red" delay={0.3} />
                    </div>

                    {/* Tabs & Filters */}
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex bg-white/5 rounded-xl p-1 gap-1">
                            {["all", "leave", "od"].map(t => (
                                <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? "bg-indigo-500/20 text-indigo-400" : "text-gray-400 hover:text-white"}`}>
                                    {t === "all" ? "All" : t.toUpperCase()}
                                </button>
                            ))}
                        </div>
                        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-sm focus:outline-none">
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-sm focus:outline-none">
                            <option value="">All Classes</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    {/* Table */}
                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Roll No</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Student</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Class</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Type</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Date</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Status</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((l, i) => (
                                        <tr key={l.id} ref={el => rowsRef.current[i] = el} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                            <td className="py-3 px-4 font-mono text-gray-400">{l.roll_no}</td>
                                            <td className="py-3 px-4">{l.student_name}</td>
                                            <td className="py-3 px-4 text-gray-400">{l.class_name || "—"}</td>
                                            <td className="py-3 px-4"><Badge variant={l.type}>{l.type}</Badge></td>
                                            <td className="py-3 px-4 text-gray-400">{formatDate(l.from_date)}{l.to_date !== l.from_date ? ` → ${formatDate(l.to_date)}` : ""}</td>
                                            <td className="py-3 px-4"><Badge variant={l.status}>{l.status}</Badge></td>
                                            <td className="py-3 px-4">
                                                <div className="flex gap-1">
                                                    <button onClick={() => setViewLeave(l)} className="p-2 rounded-lg hover:bg-white/5 text-gray-400"><Eye size={16} /></button>
                                                    {l.status === "pending" && (
                                                        <>
                                                            <button onClick={() => handleApprove(l.id)} className="p-2 rounded-lg hover:bg-green-500/10 text-green-400"><Check size={16} /></button>
                                                            <button onClick={() => handleReject(l.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-red-400"><X size={16} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-gray-500">No leave requests found</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>

            <Modal isOpen={!!viewLeave} onClose={() => setViewLeave(null)} title="Leave Request Details">
                {viewLeave && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-400">Student:</span> <span className="ml-2">{viewLeave.student_name}</span></div>
                            <div><span className="text-gray-400">Roll No:</span> <span className="ml-2 font-mono">{viewLeave.roll_no}</span></div>
                            <div><span className="text-gray-400">Class:</span> <span className="ml-2">{viewLeave.class_name}</span></div>
                            <div><span className="text-gray-400">Type:</span> <span className="ml-2"><Badge variant={viewLeave.type}>{viewLeave.type}</Badge></span></div>
                            <div><span className="text-gray-400">From:</span> <span className="ml-2">{formatDate(viewLeave.from_date)}</span></div>
                            <div><span className="text-gray-400">To:</span> <span className="ml-2">{formatDate(viewLeave.to_date)}</span></div>
                        </div>
                        <div className="bg-white/5 rounded-xl p-4">
                            <p className="text-xs text-gray-400 mb-1">Reason</p>
                            <p className="text-sm">{viewLeave.reason}</p>
                        </div>
                        {viewLeave.document_url && (
                            <a href={viewLeave.document_url} target="_blank" rel="noreferrer" className="text-sm text-indigo-400 hover:underline">📎 View Document</a>
                        )}
                        {viewLeave.status === "pending" && (
                            <div className="space-y-3 pt-2 border-t border-white/5">
                                <textarea placeholder="Remarks (optional)" value={remarks} onChange={e => setRemarks(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm h-20 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                                <div className="flex gap-3">
                                    <button onClick={() => { handleApprove(viewLeave.id); setViewLeave(null); }} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 py-3 rounded-xl font-medium text-sm hover:scale-[1.02] transition-all">Approve</button>
                                    <button onClick={() => { handleReject(viewLeave.id); setViewLeave(null); }} className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 py-3 rounded-xl font-medium text-sm hover:scale-[1.02] transition-all">Reject</button>
                                </div>
                            </div>
                        )}
                        {viewLeave.admin_remarks && (
                            <div className="bg-white/5 rounded-xl p-4">
                                <p className="text-xs text-gray-400 mb-1">Admin Remarks</p>
                                <p className="text-sm">{viewLeave.admin_remarks}</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default LeaveManagement;
