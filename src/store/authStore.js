import { create } from "zustand";
import { supabase } from "@/lib/supabase";

export const useAuthStore = create((set) => ({
    user: null,
    profile: null,
    studentProfile: null,
    loading: true,

    initialize: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
            const { data: profile } = await supabase
                .from("profiles").select("*").eq("id", session.user.id).single();
            set({ user: session.user, profile, loading: false });
        } else {
            set({ loading: false });
        }
    },

    // Admin/Teacher login via Supabase Auth
    loginWithEmail: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const { data: profile } = await supabase
            .from("profiles").select("*").eq("id", data.user.id).single();

        if (!profile) {
            console.error("DEBUG: User authenticated but no profile found in 'profiles' table.");
            console.error("Copy this ID to your SQL Editor:", data.user.id);
            await supabase.auth.signOut();
            throw new Error(`Profile not found for ID: ${data.user.id}. Please add this ID to your 'profiles' table.`);
        }

        set({ user: data.user, profile });
        return profile;
    },

    // Student login via roll_no + name + gender + email (no Supabase Auth required)
    loginStudent: async ({ rollNo, name, gender, email }) => {
        const { data, error } = await supabase
            .from("students")
            .select("*, classes(name, code)")
            .eq("roll_no", rollNo)
            .eq("name", name)
            .eq("gender", gender)
            .eq("email", email)
            .single();
        if (error || !data) throw new Error("Invalid credentials");
        set({ studentProfile: data, profile: { role: "student", name: data.name } });
        return data;
    },

    logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, profile: null, studentProfile: null });
    },
}));
