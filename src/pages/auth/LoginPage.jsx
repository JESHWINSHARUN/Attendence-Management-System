import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { animateLoginPage } from "@/animations/loginAnimation";
import { User, Shield, GraduationCap, Mail, Lock, Hash, ArrowRight } from "lucide-react";

const LoginPage = () => {
    const [role, setRole] = useState("student");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { loginWithEmail, loginStudent } = useAuthStore();

    const containerRef = useRef(null);
    const formRef = useRef(null);
    const orb1Ref = useRef(null);
    const orb2Ref = useRef(null);

    useEffect(() => {
        animateLoginPage(containerRef, formRef, orb1Ref, orb2Ref);
    }, []);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        rollNo: "",
        name: "",
        gender: "male",
    });

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (role === "student") {
                await loginStudent({
                    rollNo: formData.rollNo,
                    name: formData.name,
                    gender: formData.gender,
                    email: formData.email,
                });
                navigate("/student");
            } else {
                const profile = await loginWithEmail(formData.email, formData.password);
                if (!profile) {
                    throw new Error("Account setup incomplete. Your profile was not found.");
                }
                if (profile.role !== role) {
                    throw new Error(`Unauthorized. You are not an ${role}.`);
                }
                navigate(`/${role}`);
            }
        } catch (err) {
            setError(err.message || "Login failed. Please check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    const roleStyles = {
        admin: { color: "from-indigo-500 to-purple-600", accent: "indigo" },
        teacher: { color: "from-emerald-500 to-teal-600", accent: "emerald" },
        student: { color: "from-amber-500 to-orange-600", accent: "amber" },
    };

    return (
        <div ref={containerRef} className="min-h-screen relative bg-[#0f0f1a] overflow-hidden flex items-center justify-center p-4">
            {/* 3D Animated Orbs */}
            <div ref={orb1Ref} className="absolute -top-24 -left-24 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
            <div ref={orb2Ref} className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none" />

            <div ref={formRef} className="relative z-10 w-full max-w-lg">
                <div className="glass-card overflow-hidden shadow-2xl border-white/10">
                    {/* Header & Tabs */}
                    <div className="p-8 pb-4">
                        <h1 className="text-4xl font-display font-bold text-center mb-8 tracking-tight">
                            Welcome Back
                        </h1>

                        <div className="flex p-1 bg-white/5 rounded-xl gap-1">
                            {[
                                { id: "admin", icon: Shield, label: "Admin" },
                                { id: "teacher", icon: GraduationCap, label: "Teacher" },
                                { id: "student", icon: User, label: "Student" },
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => setRole(t.id)}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all duration-300 ${role === t.id
                                        ? `bg-gradient-to-r ${roleStyles[t.id].color} text-white shadow-lg`
                                        : "text-gray-400 hover:text-white hover:bg-white/5"
                                        }`}
                                >
                                    <t.icon size={18} />
                                    <span className="font-medium">{t.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="p-8 pt-4 space-y-6">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-sm animate-shake">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            {role === "student" ? (
                                <>
                                    <div className="relative">
                                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                        <input
                                            name="rollNo"
                                            placeholder="Roll Number"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-mono"
                                            onChange={handleInputChange}
                                            value={formData.rollNo}
                                        />
                                    </div>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                        <input
                                            name="name"
                                            placeholder="Full Name"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                                            onChange={handleInputChange}
                                            value={formData.name}
                                        />
                                    </div>
                                    <div className="relative">
                                        <select
                                            name="gender"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all appearance-none"
                                            onChange={handleInputChange}
                                            value={formData.gender}
                                        >
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </>
                            ) : null}

                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="Email Address"
                                    required
                                    className={`w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all ${role === 'admin' ? 'focus:ring-indigo-500/50' :
                                        role === 'teacher' ? 'focus:ring-emerald-500/50' : 'focus:ring-amber-500/50'
                                        }`}
                                    onChange={handleInputChange}
                                    value={formData.email}
                                />
                            </div>

                            {role !== "student" && (
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                    <input
                                        name="password"
                                        type="password"
                                        placeholder="Password"
                                        required
                                        className={`w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all ${role === 'admin' ? 'focus:ring-indigo-500/50' : 'focus:ring-emerald-500/50'
                                            }`}
                                        onChange={handleInputChange}
                                        value={formData.password}
                                    />
                                </div>
                            )}
                        </div>

                        <button
                            disabled={loading}
                            className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-lg transition-all duration-300 ${loading ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                                } bg-gradient-to-r ${roleStyles[role].color} text-white`}
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign In <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="p-8 pt-0 text-center">
                        <p className="text-gray-500 text-sm">
                            Secured by Supabase Authentication
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
