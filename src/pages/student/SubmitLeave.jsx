import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Badge from "@/components/common/Badge";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { formatDate } from "@/utils/formatDate";
import { Upload, CheckCircle, FileText } from "lucide-react";

const SubmitLeave = () => {
    const { studentProfile } = useAuthStore();
    const [type, setType] = useState("leave");
    const [absentDates, setAbsentDates] = useState([]);
    const [selectedDates, setSelectedDates] = useState([]);
    const [reason, setReason] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [pastLeaves, setPastLeaves] = useState([]);
    const formRef = useRef(null);
    const checkRef = useRef(null);

    useEffect(() => { if (studentProfile) loadData(); }, [studentProfile]);

    useEffect(() => {
        if (formRef.current) {
            const fields = formRef.current.querySelectorAll('.form-field');
            gsap.fromTo(fields, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: "power2.out" });
        }
    }, [absentDates]);

    const loadData = async () => {
        // Fetch absent dates
        const { data: absent } = await supabase
            .from("attendance")
            .select("date, id")
            .eq("student_id", studentProfile.id)
            .eq("status", "absent")
            .order("date", { ascending: false });
        setAbsentDates(absent || []);

        // Fetch past leave requests
        const { data: leaves } = await supabase
            .from("leave_requests")
            .select("*")
            .eq("student_id", studentProfile.id)
            .order("submitted_at", { ascending: false })
            .limit(10);
        setPastLeaves(leaves || []);
    };

    const toggleDate = (date) => {
        setSelectedDates(prev =>
            prev.includes(date) ? prev.filter(d => d !== date) : [...prev, date]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedDates.length === 0) { setError("Select at least one date"); return; }
        if (reason.length < 20) { setError("Reason must be at least 20 characters"); return; }

        setLoading(true);
        setError("");

        try {
            let documentUrl = null;
            if (file) {
                const fileName = `${studentProfile.id}_${Date.now()}_${file.name}`;
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from("leave-documents")
                    .upload(fileName, file);
                if (uploadError) throw uploadError;
                const { data: urlData } = supabase.storage.from("leave-documents").getPublicUrl(fileName);
                documentUrl = urlData.publicUrl;
            }

            const sortedDates = [...selectedDates].sort();
            const { error: insertError } = await supabase.from("leave_requests").insert({
                student_id: studentProfile.id,
                class_id: studentProfile.class_id,
                type,
                reason,
                from_date: sortedDates[0],
                to_date: sortedDates[sortedDates.length - 1],
                document_url: documentUrl,
            });
            if (insertError) throw insertError;

            setSuccess(true);
            if (checkRef.current) {
                gsap.fromTo(checkRef.current,
                    { scale: 0, rotation: -180 },
                    { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)" }
                );
            }

            setTimeout(() => {
                setSuccess(false);
                setSelectedDates([]);
                setReason("");
                setFile(null);
                loadData();
            }, 2000);
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    };

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="student" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Submit Leave / OD" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    {success ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-4">
                            <div ref={checkRef}>
                                <CheckCircle size={64} className="text-green-400" />
                            </div>
                            <p className="text-xl font-display font-bold text-green-400">Submitted Successfully!</p>
                            <p className="text-gray-400 text-sm">Your request is pending review.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <form ref={formRef} onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
                                <h3 className="font-display font-bold text-lg">New Request</h3>

                                {error && <div className="form-field bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}

                                {/* Type Selector */}
                                <div className="form-field flex bg-white/5 rounded-xl p-1 gap-1">
                                    <button type="button" onClick={() => setType("leave")} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${type === "leave" ? "bg-amber-500/20 text-amber-400" : "text-gray-400"}`}>Leave</button>
                                    <button type="button" onClick={() => setType("od")} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${type === "od" ? "bg-blue-500/20 text-blue-400" : "text-gray-400"}`}>OD</button>
                                </div>

                                {/* Absent Dates */}
                                <div className="form-field">
                                    <label className="text-sm text-gray-400 mb-2 block">Select Absent Date(s)</label>
                                    {absentDates.length > 0 ? (
                                        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                                            {absentDates.map(d => (
                                                <button
                                                    type="button"
                                                    key={d.date}
                                                    onClick={() => toggleDate(d.date)}
                                                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${selectedDates.includes(d.date)
                                                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                                            : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
                                                        }`}
                                                >
                                                    {formatDate(d.date)}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-sm">No absent dates available</p>
                                    )}
                                </div>

                                {/* Reason */}
                                <div className="form-field">
                                    <label className="text-sm text-gray-400 mb-2 block">Reason <span className="text-gray-600">(min 20 chars)</span></label>
                                    <textarea
                                        value={reason}
                                        onChange={e => setReason(e.target.value)}
                                        placeholder="Describe the reason for your absence..."
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm h-28 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                                    />
                                    <p className="text-xs text-gray-600 mt-1">{reason.length}/20 characters</p>
                                </div>

                                {/* File Upload */}
                                <div className="form-field">
                                    <label className="text-sm text-gray-400 mb-2 block">Supporting Document (optional)</label>
                                    <label className="flex items-center gap-3 bg-white/5 border border-dashed border-white/10 rounded-xl p-4 cursor-pointer hover:bg-white/[0.08] transition-all">
                                        <Upload size={20} className="text-gray-500" />
                                        <span className="text-sm text-gray-400">{file ? file.name : "Click to upload"}</span>
                                        <input type="file" className="hidden" onChange={e => setFile(e.target.files?.[0])} />
                                    </label>
                                </div>

                                <button type="submit" disabled={loading || selectedDates.length === 0} className="form-field w-full bg-gradient-to-r from-amber-500 to-orange-600 py-3.5 rounded-xl font-bold hover:scale-[1.02] transition-all disabled:opacity-50">
                                    {loading ? "Submitting..." : "Submit Request"}
                                </button>
                            </form>

                            {/* Past Requests */}
                            <div className="glass-card p-6">
                                <h3 className="font-display font-bold text-lg mb-4">Past Requests</h3>
                                <div className="space-y-3">
                                    {pastLeaves.map(l => (
                                        <div key={l.id} className="bg-white/[0.02] rounded-xl p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <Badge variant={l.type}>{l.type}</Badge>
                                                <Badge variant={l.status}>{l.status}</Badge>
                                            </div>
                                            <p className="text-xs text-gray-400">{formatDate(l.from_date)}{l.to_date !== l.from_date ? ` → ${formatDate(l.to_date)}` : ""}</p>
                                            <p className="text-sm text-gray-300 mt-1 line-clamp-2">{l.reason}</p>
                                            {l.admin_remarks && <p className="text-xs text-indigo-400 mt-2">Remarks: {l.admin_remarks}</p>}
                                        </div>
                                    ))}
                                    {pastLeaves.length === 0 && <p className="text-gray-500 text-center py-8 text-sm">No past requests</p>}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default SubmitLeave;
