import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Modal from "@/components/common/Modal";
import Badge from "@/components/common/Badge";
import { supabase } from "@/lib/supabase";
import { gsap } from "@/animations/gsap.config";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const ManageTeachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [filterDept, setFilterDept] = useState("");
    const [form, setForm] = useState({ name: "", email: "", password: "", employee_id: "", subject: "", phone: "", department_id: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const rowsRef = useRef([]);

    useEffect(() => {
        loadTeachers();
        loadDepartments();
    }, []);

    useEffect(() => {
        if (rowsRef.current.length > 0) {
            gsap.fromTo(rowsRef.current.filter(Boolean),
                { x: -30, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "power2.out" }
            );
        }
    }, [teachers]);

    const loadTeachers = async () => {
        const { data } = await supabase
            .from("teachers")
            .select("*, profiles(name, email), departments(name)")
            .order("employee_id");
        setTeachers(data || []);
    };

    const loadDepartments = async () => {
        const { data } = await supabase.from("departments").select("*");
        setDepartments(data || []);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            if (editing) {
                await supabase.from("teachers").update({
                    employee_id: form.employee_id, subject: form.subject, phone: form.phone, department_id: form.department_id || null,
                }).eq("id", editing.id);
                await supabase.from("profiles").update({ name: form.name }).eq("id", editing.id);
            } else {
                // Create Supabase Auth user first
                const { data: authData, error: authError } = await supabase.auth.admin
                    ? await supabase.auth.signUp({ email: form.email, password: form.password })
                    : await supabase.auth.signUp({ email: form.email, password: form.password });
                if (authError) throw authError;

                // Create profile
                await supabase.from("profiles").insert({
                    id: authData.user.id, role: "teacher", name: form.name, email: form.email,
                });

                // Create teacher record
                await supabase.from("teachers").insert({
                    id: authData.user.id, employee_id: form.employee_id, subject: form.subject,
                    phone: form.phone, department_id: form.department_id || null,
                });
            }
            setShowModal(false);
            setEditing(null);
            setForm({ name: "", email: "", password: "", employee_id: "", subject: "", phone: "", department_id: "" });
            loadTeachers();
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    };

    const handleEdit = (teacher) => {
        setEditing(teacher);
        setForm({
            name: teacher.profiles?.name || "", email: teacher.profiles?.email || "", password: "",
            employee_id: teacher.employee_id, subject: teacher.subject, phone: teacher.phone || "",
            department_id: teacher.department_id || "",
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this teacher?")) return;
        await supabase.from("teachers").delete().eq("id", id);
        await supabase.from("profiles").delete().eq("id", id);
        loadTeachers();
    };

    const filtered = teachers.filter(t => {
        const matchSearch = !search || t.profiles?.name?.toLowerCase().includes(search.toLowerCase()) || t.employee_id?.toLowerCase().includes(search.toLowerCase());
        const matchDept = !filterDept || t.department_id === filterDept;
        return matchSearch && matchDept;
    });

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="admin" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Manage Teachers" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search teachers..." className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                        </div>
                        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="">All Departments</option>
                            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                        <button onClick={() => { setEditing(null); setForm({ name: "", email: "", password: "", employee_id: "", subject: "", phone: "", department_id: "" }); setShowModal(true); }} className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 rounded-xl font-medium text-sm hover:scale-[1.02] transition-all">
                            <Plus size={18} /> Add Teacher
                        </button>
                    </div>

                    {/* Table */}
                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Employee ID</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Name</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Subject</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Department</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((t, i) => (
                                        <tr key={t.id} ref={el => rowsRef.current[i] = el} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                            <td className="py-4 px-6 font-mono text-indigo-400">{t.employee_id}</td>
                                            <td className="py-4 px-6">{t.profiles?.name}</td>
                                            <td className="py-4 px-6 text-gray-300">{t.subject}</td>
                                            <td className="py-4 px-6 text-gray-400">{t.departments?.name || "—"}</td>
                                            <td className="py-4 px-6">
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleEdit(t)} className="p-2 rounded-lg hover:bg-blue-500/10 text-blue-400 transition-all"><Pencil size={16} /></button>
                                                    <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-all"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr><td colSpan={5} className="text-center py-12 text-gray-500">No teachers found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Teacher" : "Add Teacher"}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}
                    <input name="name" placeholder="Full Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    {!editing && (
                        <>
                            <input name="email" type="email" placeholder="Email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                            <input name="password" type="password" placeholder="Password (min 6 chars)" required minLength={6} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                        </>
                    )}
                    <input name="employee_id" placeholder="Employee ID" required value={form.employee_id} onChange={e => setForm({ ...form, employee_id: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    <input name="subject" placeholder="Subject" required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    <input name="phone" placeholder="Phone (optional)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    <select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                        <option value="">Select Department</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 py-3 rounded-xl font-medium hover:scale-[1.02] transition-all disabled:opacity-50">
                        {loading ? "Saving..." : editing ? "Update Teacher" : "Add Teacher"}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default ManageTeachers;
