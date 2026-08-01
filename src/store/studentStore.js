import { create } from "zustand";
import { api } from "@/lib/api";

export const useStudentStore = create((set) => ({
    students: [],
    loading: false,

    fetchStudents: async (classId = null) => {
        set({ loading: true });
        try {
            const query = classId ? `?classId=${classId}` : "";
            const data = await api.get(`/students${query}`);
            set({ students: data || [], loading: false });
            return data;
        } catch (err) {
            set({ loading: false });
            console.error("Fetch students error:", err);
            return [];
        }
    },

    addStudent: async (student) => {
        const data = await api.post("/students", student);
        set((state) => ({ students: [...state.students, data] }));
        return data;
    },

    updateStudent: async (id, updates) => {
        const data = await api.put(`/students/${id}`, updates);
        set((state) => ({ students: state.students.map(s => s.id === id ? data : s) }));
        return data;
    },

    deleteStudent: async (id) => {
        await api.delete(`/students/${id}`);
        set((state) => ({ students: state.students.filter(s => s.id !== id) }));
    },
}));
