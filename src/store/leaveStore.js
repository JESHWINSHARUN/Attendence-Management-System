import { create } from "zustand";
import { supabase } from "@/lib/supabase";

export const useLeaveStore = create((set, get) => ({
    leaves: [],
    loading: false,

    fetchLeaves: async (filters = {}) => {
        set({ loading: true });
        let query = supabase.from("leave_overview").select("*").order("submitted_at", { ascending: false });
        if (filters.status) query = query.eq("status", filters.status);
        if (filters.type) query = query.eq("type", filters.type);
        if (filters.classId) query = query.eq("class_id", filters.classId);
        const { data } = await query;
        set({ leaves: data || [], loading: false });
        return data;
    },

    submitLeave: async (leave) => {
        const { data, error } = await supabase.from("leave_requests").insert(leave).select().single();
        if (error) throw error;
        set((state) => ({ leaves: [data, ...state.leaves] }));
        return data;
    },

    updateLeaveStatus: async (id, status, reviewerId, remarks = "") => {
        const { error } = await supabase.from("leave_requests").update({
            status, reviewed_by: reviewerId, reviewed_at: new Date().toISOString(), admin_remarks: remarks,
        }).eq("id", id);
        if (error) throw error;
        set((state) => ({
            leaves: state.leaves.map(l => l.id === id ? { ...l, status, admin_remarks: remarks } : l),
        }));
    },
}));
