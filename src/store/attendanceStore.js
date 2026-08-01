import { create } from "zustand";
import { api } from "@/lib/api";

export const useAttendanceStore = create((set, get) => ({
    attendance: [],
    loading: false,
    summary: null,

    fetchAttendance: async (classId, date) => {
        set({ loading: true });
        try {
            const data = await api.get(`/attendance?classId=${classId}&date=${date}`);
            set({ attendance: data || [], loading: false });
            return data;
        } catch (err) {
            set({ loading: false });
            console.error("Fetch attendance error:", err);
            return [];
        }
    },

    markAttendance: async (records) => {
        const data = await api.post("/attendance", records);
        return data;
    },

    updateAttendanceStatus: async (id, status) => {
        await api.patch(`/attendance/${id}`, { status });
        const attendance = get().attendance.map(a =>
            a.id === id ? { ...a, status } : a
        );
        set({ attendance });
    },

    fetchClassDailySummary: async (classId, date) => {
        const data = await api.get(`/attendance/summary/daily?classId=${classId}&date=${date}`);
        set({ summary: data });
        return data;
    },

    fetchStudentAttendanceSummary: async (studentId) => {
        const data = await api.get(`/attendance/summary/student/${studentId}`);
        return data;
    },
}));
