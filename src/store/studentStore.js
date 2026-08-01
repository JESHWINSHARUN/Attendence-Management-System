import { create } from "zustand";
import { supabase } from "@/lib/supabase";

export const useStudentStore = create((set) => ({
    students: [],
    loading: false,

    fetchStudents: async (classId = null) => {
        set({ loading: true });
        let query = supabase.from("students").select("*, classes(name, code), departments(name)").order("roll_no");
        if (classId) query = query.eq("class_id", classId);
        const { data } = await query;
        set({ students: data || [], loading: false });
        return data;
    },

    addStudent: async (student) => {
        const { data, error } = await supabase.from("students").insert(student).select().single();
        if (error) throw error;
        set((state) => ({ students: [...state.students, data] }));
        return data;
    },

    updateStudent: async (id, updates) => {
        const { data, error } = await supabase.from("students").update(updates).eq("id", id).select().single();
        if (error) throw error;
        set((state) => ({ students: state.students.map(s => s.id === id ? data : s) }));
        return data;
    },

    deleteStudent: async (id) => {
        const { error } = await supabase.from("students").delete().eq("id", id);
        if (error) throw error;
        set((state) => ({ students: state.students.filter(s => s.id !== id) }));
    },
}));
