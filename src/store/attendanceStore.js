import { create } from "zustand";
import { supabase } from "@/lib/supabase";

export const useAttendanceStore = create((set, get) => ({
    attendance: [],
    loading: false,
    summary: null,

    fetchAttendance: async (classId, date) => {
        set({ loading: true });
        const { data, error } = await supabase
            .from("attendance")
            .select("*, students(roll_no, name, gender)")
            .eq("class_id", classId)
            .eq("date", date)
            .order("students(roll_no)");
        set({ attendance: data || [], loading: false });
        return data;
    },

    markAttendance: async (records) => {
        const { data, error } = await supabase
            .from("attendance")
            .upsert(records, { onConflict: "student_id,class_id,date" });
        if (error) throw error;
        return data;
    },

    updateAttendanceStatus: async (id, status) => {
        const { error } = await supabase
            .from("attendance")
            .update({ status })
            .eq("id", id);
        if (error) throw error;
        const attendance = get().attendance.map(a =>
            a.id === id ? { ...a, status } : a
        );
        set({ attendance });
    },

    fetchClassDailySummary: async (classId, date) => {
        const { data } = await supabase
            .from("class_daily_summary")
            .select("*")
            .eq("class_id", classId)
            .eq("date", date)
            .single();
        set({ summary: data });
        return data;
    },

    fetchStudentAttendanceSummary: async (studentId) => {
        const { data } = await supabase
            .from("student_attendance_summary")
            .select("*")
            .eq("student_id", studentId)
            .single();
        return data;
    },
}));
