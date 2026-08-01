import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import Modal from "@/components/common/Modal";
import Badge from "@/components/common/Badge";
import { useStudentStore } from "@/store/studentStore";
import { api } from "@/lib/api";
import { gsap } from "@/animations/gsap.config";
import { Plus, Pencil, Trash2, Search, Download } from "lucide-react";

const ManageStudents = () => {
    const { students, fetchStudents, addStudent, updateStudent, deleteStudent } = useStudentStore();
    const [classes, setClasses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [filterClass, setFilterClass] = useState("");
    const [filterGender, setFilterGender] = useState("");
    const [form, setForm] = useState({ roll_no: "", name: "", email: "", gender: "male", phone: "", class_id: "", department_id: "", dob: "", address: "", guardian_name: "", guardian_phone: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const cardsRef = useRef([]);

    useEffect(() => { fetchStudents(); loadMeta(); }, []);

    useEffect(() => {
        if (cardsRef.current.length > 0) {
            gsap.fromTo(cardsRef.current.filter(Boolean),
                { opacity: 0, scale: 0.9, rotationY: 15 },
                { opacity: 1, scale: 1, rotationY: 0, duration: 0.5, stagger: 0.06, ease: "back.out(1.2)", transformPerspective: 1200 }
            );
        }
    }, [students]);

    const loadMeta = async () => {
        try {
            const [c, d] = await Promise.all([api.get("/classes"), api.get("/departments")]);
            setClasses(c || []);
            setDepartments(d || []);
        } catch (err) {
            console.error("Error loading classes and departments:", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            if (editing) {
                await updateStudent(editing.id, form);
            } else {
                await addStudent(form);
            }
            setShowModal(false);
            setEditing(null);
            resetForm();
            fetchStudents();
        } catch (err) { setError(err.message); }
        setLoading(false);
    };

    const resetForm = () => setForm({ roll_no: "", name: "", email: "", gender: "male", phone: "", class_id: "", department_id: "", dob: "", address: "", guardian_name: "", guardian_phone: "" });

    const handleEdit = (s) => {
        setEditing(s);
        setForm({
            roll_no: s.rollNo || s.roll_no || "",
            name: s.name || "",
            email: s.email || "",
            gender: s.gender || "male",
            phone: s.phone || "",
            class_id: s.classEntity?.id || s.class_id || "",
            department_id: s.department?.id || s.department_id || "",
            dob: s.dob || "",
            address: s.address || "",
            guardian_name: s.guardianName || s.guardian_name || "",
            guardian_phone: s.guardianPhone || s.guardian_phone || ""
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this student?")) return;
        await deleteStudent(id);
    };

    const exportCSV = () => {
        const headers = ["Roll No", "Name", "Gender", "Email", "Class", "Phone"];
        const rows = filtered.map(s => [s.rollNo || s.roll_no, s.name, s.gender, s.email, s.classEntity?.name || s.classes?.name || "", s.phone || ""]);
        const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "students.csv";
        a.click();
    };

    const filtered = students.filter(s => {
        const rollNoStr = s.rollNo || s.roll_no || "";
        const matchSearch = !search || s.name?.toLowerCase().includes(search.toLowerCase()) || rollNoStr.toLowerCase().includes(search.toLowerCase());
        const currentClassId = s.classEntity?.id || s.class_id;
        const matchClass = !filterClass || currentClassId === filterClass;
        const matchGender = !filterGender || s.gender?.toLowerCase() === filterGender.toLowerCase();
        return matchSearch && matchClass && matchGender;
    });

    return (
        <div className="flex min-h-screen bg-[#0a0a14]">
            <Sidebar role="admin" />
            <div className="flex-1 flex flex-col">
                <Navbar title="Manage Students" />
                <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students..." className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                        </div>
                        <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="">All Classes</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <select value={filterGender} onChange={e => setFilterGender(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="">All Genders</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                        <button onClick={exportCSV} className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm hover:bg-white/10 transition-all">
                            <Download size={16} /> Export
                        </button>
                        <button onClick={() => { setEditing(null); resetForm(); setShowModal(true); }} className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 rounded-xl font-medium text-sm hover:scale-[1.02] transition-all">
                            <Plus size={18} /> Add Student
                        </button>
                    </div>

                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Roll No</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Name</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Gender</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Email</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Class</th>
                                        <th className="text-left py-4 px-6 text-gray-400 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((s, i) => (
                                        <tr key={s.id} ref={el => cardsRef.current[i] = el} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                                            <td className="py-4 px-6 font-mono text-amber-400">{s.rollNo || s.roll_no}</td>
                                            <td className="py-4 px-6">{s.name}</td>
                                            <td className="py-4 px-6"><Badge variant={s.gender}>{s.gender}</Badge></td>
                                            <td className="py-4 px-6 text-gray-400">{s.email}</td>
                                            <td className="py-4 px-6 text-gray-300">{s.classEntity?.name || s.classes?.name || "—"}</td>
                                            <td className="py-4 px-6">
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleEdit(s)} className="p-2 rounded-lg hover:bg-blue-500/10 text-blue-400 transition-all"><Pencil size={16} /></button>
                                                    <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-all"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-500">No students found</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Student" : "Add Student"} size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">{error}</div>}
                    <div className="grid grid-cols-2 gap-4">
                        <input placeholder="Roll Number" required value={form.roll_no} onChange={e => setForm({ ...form, roll_no: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                        <input placeholder="Full Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                        <input type="email" placeholder="Email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                        <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                        <input type="date" placeholder="Date of Birth" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                        <select value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="">Select Class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                        </select>
                        <select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none">
                            <option value="">Select Department</option>
                            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                        <input placeholder="Guardian Name" value={form.guardian_name} onChange={e => setForm({ ...form, guardian_name: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                        <input placeholder="Guardian Phone" value={form.guardian_phone} onChange={e => setForm({ ...form, guardian_phone: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
                    </div>
                    <textarea placeholder="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 h-20 resize-none" />
                    <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-amber-500 to-orange-600 py-3 rounded-xl font-medium hover:scale-[1.02] transition-all disabled:opacity-50">
                        {loading ? "Saving..." : editing ? "Update Student" : "Add Student"}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default ManageStudents;
