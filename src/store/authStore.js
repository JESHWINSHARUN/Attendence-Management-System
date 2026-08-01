import { create } from "zustand";
import { api } from "@/lib/api";

export const useAuthStore = create((set) => ({
    user: null,
    profile: null,
    studentProfile: null,
    loading: true,

    initialize: async () => {
        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");
        const savedProfile = localStorage.getItem("profile");
        const savedStudent = localStorage.getItem("studentProfile");

        if (token && savedProfile) {
            set({
                user: savedUser ? JSON.parse(savedUser) : null,
                profile: JSON.parse(savedProfile),
                studentProfile: savedStudent ? JSON.parse(savedStudent) : null,
                loading: false,
            });
        } else {
            set({ loading: false });
        }
    },

    // Admin/Teacher login via Spring Boot REST API
    loginWithEmail: async (email, password) => {
        const data = await api.post("/auth/login", { email, password });
        
        localStorage.setItem("token", data.token);
        const profile = { id: data.id, role: data.role, name: data.name, email: data.email };
        localStorage.setItem("profile", JSON.stringify(profile));
        localStorage.setItem("user", JSON.stringify({ id: data.id, email: data.email }));
        localStorage.removeItem("studentProfile");

        set({ user: { id: data.id, email: data.email }, profile, studentProfile: null });
        return profile;
    },

    // Student login via rollNo + name + gender + email
    loginStudent: async ({ rollNo, name, gender, email }) => {
        const data = await api.post("/auth/student-login", { rollNo, name, gender, email });

        localStorage.setItem("token", data.token);
        const profile = { role: "student", name: data.name, id: data.id };
        localStorage.setItem("profile", JSON.stringify(profile));
        localStorage.setItem("studentProfile", JSON.stringify(data.studentProfile));
        localStorage.removeItem("user");

        set({ studentProfile: data.studentProfile, profile, user: null });
        return data.studentProfile;
    },

    logout: async () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("profile");
        localStorage.removeItem("studentProfile");
        set({ user: null, profile: null, studentProfile: null });
    },
}));
