import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Modal from "@/components/common/Modal";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { BookOpen, Plus, UserPlus, X } from "lucide-react";

const AssignClasses = () => {
    const [classes, setClasses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [showAssign, setShowAssign] = useState(null);
    const [showAdd, setShowAdd] = useState(false);
    const [assignForm, setAssignForm] = useState({ teacher_id: "", subject: "" });
    const [classForm, setClassForm] = useState({ name: "", code: "", academic_year: "", semester: 1, department_id: "" });
    const [departments, setDepartments] = useState([]);
    const [error, setError] = useState("");
    const cardsRef = useRef([]);

    useEffect(() => { loadAll(); }, []);

    useEffect(() => {
        cardsRef.current.filter(Boolean).forEach((el, i) => {
            gsap.fromTo(el,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, delay: i * 0.08, ease: "back.out(1.2)" }
            );
            gsap.to(el, { y: -5, duration: 2.5, repeat: -1, yoyo: true, ease: "power1.inOut", delay: i * 0.3 });
        });
    }, [classes]);

    const loadAll = async () => {
        const [c, t, a, d] = await Promise.all([
            supabase.from("classes").select("*, departments(name)").order("name"),
            supabase.from("teachers").select("*, profiles(name)"),
            supabase.from("class_teacher_assignments").select("*, teachers(profiles(name)), classes(name)"),
            supabase.from("departments").select("*"),
        ]);
        setClasses(c.data || []);
        setTeachers(t.data || []);
        setAssignments(a.data || []);
        setDepartments(d.data || []);
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        setError("");
        try {
            const { error: err } = await supabase.from("class_teacher_assignments").insert({
                class_id: showAssign, teacher_id: assignForm.teacher_id, subject: assignForm.subject,
            });
            if (err) throw err;
            setShowAssign(null);
            setAssignForm({ teacher_id: "", subject: "" });
            loadAll();
        } catch (err) { setError(err.message); }
    };

    const handleRemoveAssignment = async (id) => {
        if (!confirm("Remove this assignment?")) return;
        await supabase.from("class_teacher_assignments").delete().eq("id", id);
        loadAll();
    };

    const handleAddClass = async (e) => {
        e.preventDefault();
        setError("");
        try {
            const { error: err } = await supabase.from("classes").insert(classForm);
            if (err) throw err;
            setShowAdd(false);
            setClassForm({ name: "", code: "", academic_year: "", semester: 1, department_id: "" });
            loadAll();
        } catch (err) { setError(err.message); }
    };

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="admin" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Assign Classes" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="flex justify-end">
                        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-600 px-5 py-3 rounded-xl font-medium text-sm hover:scale-[1.02] transition-all">
                            <Plus size={18} /> Add Class
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {classes.map((cls, i) => {
                            const clsAssignments = assignments.filter(a => a.class_id === cls.id);
                            return (
                                <div key={cls.id} ref={el => cardsRef.current[i] = el} className="glass-card p-6 hover:border-blue-500/30 transition-all">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                                            <BookOpen size={22} />
                                        </div>
                                        <div>
                                            <h3 className="font-display font-bold">{cls.name}</h3>
                                            <p className="text-xs text-gray-500 font-mono">{cls.code} · Sem {cls.semester}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-3">{cls.departments?.name || "No dept"} · {cls.academic_year}</p>

                                    {clsAssignments.length > 0 && (
                                        <div className="space-y-2 mb-4">
                                            <p className="text-xs text-gray-400 font-medium">Assigned Teachers:</p>
                                            {clsAssignments.map(a => (
                                                <div key={a.id} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                                                    <span className="text-sm">{a.teachers?.profiles?.name} <span className="text-gray-500">({a.subject})</span></span>
                                                    <button onClick={() => handleRemoveAssignment(a.id)} className="text-red-400 hover:text-red-300"><X size={14} /></button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <button onClick={() => { setShowAssign(cls.id); setError(""); }} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-white/10 text-sm text-gray-400 hover:text-white hover:border-blue-500/30 hover:bg-blue-500/5 transition-all">
                                        <UserPlus size={16} /> Assign Teacher
                                    </button>
                                </div>
                            );
                        })}
                        {classes.length === 0 && <p className="text-gray-500 col-span-full text-center py-12">No classes yet. Add one to get started.</p>}
                    </div>
                </main>
            </div>

            <Modal isOpen={!!showAssign} onClose={() => setShowAssign(null)} title="Assign Teacher">
                <form onSubmit={handleAssign} className="space-y-4">
                    {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}
                    <select required value={assignForm.teacher_id} onChange={e => setAssignForm({ ...assignForm, teacher_id: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                        <option value="">Select Teacher</option>
                        {teachers.map(t => <option key={t.id} value={t.id}>{t.profiles?.name} ({t.subject})</option>)}
                    </select>
                    <input required placeholder="Subject for this class" value={assignForm.subject} onChange={e => setAssignForm({ ...assignForm, subject: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                    <button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 py-3 rounded-xl font-medium hover:scale-[1.02] transition-all">Assign</button>
                </form>
            </Modal>

            <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Class">
                <form onSubmit={handleAddClass} className="space-y-4">
                    {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}
                    <input required placeholder="Class Name (e.g. III-B CSE)" value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                    <input required placeholder="Code (e.g. 3B-CSE)" value={classForm.code} onChange={e => setClassForm({ ...classForm, code: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                    <input required placeholder="Academic Year (e.g. 2025-2026)" value={classForm.academic_year} onChange={e => setClassForm({ ...classForm, academic_year: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                    <input type="number" min={1} max={8} required placeholder="Semester" value={classForm.semester} onChange={e => setClassForm({ ...classForm, semester: parseInt(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                    <select value={classForm.department_id} onChange={e => setClassForm({ ...classForm, department_id: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                        <option value="">Select Department</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 py-3 rounded-xl font-medium hover:scale-[1.02] transition-all">Add Class</button>
                </form>
            </Modal>
        </div>
    );
};

export default AssignClasses;
