import { create } from "zustand";
import { api } from "@/lib/api";

export const useLeaveStore = create((set) => ({
    leaves: [],
    loading: false,

    fetchLeaves: async (filters = {}) => {
        set({ loading: true });
        try {
            const queryParams = new URLSearchParams();
            if (filters.status) queryParams.append("status", filters.status);
            if (filters.studentId) queryParams.append("studentId", filters.studentId);
            
            const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
            const data = await api.get(`/leaves${query}`);
            set({ leaves: data || [], loading: false });
            return data;
        } catch (err) {
            set({ loading: false });
            console.error("Fetch leaves error:", err);
            return [];
        }
    },

    submitLeave: async (leave) => {
        const data = await api.post("/leaves", leave);
        set((state) => ({ leaves: [data, ...state.leaves] }));
        return data;
    },

    updateLeaveStatus: async (id, status, reviewerId, remarks = "") => {
        const data = await api.patch(`/leaves/${id}/status`, {
            status,
            reviewerId,
            remarks,
        });
        set((state) => ({
            leaves: state.leaves.map(l => l.id === id ? data : l),
        }));
    },
}));
