import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export const useRealtimeAttendance = (classId, onUpdate) => {
    useEffect(() => {
        if (!classId) return;
        const channel = supabase
            .channel(`attendance-${classId}`)
            .on("postgres_changes", {
                event: "*", schema: "public", table: "attendance",
                filter: `class_id=eq.${classId}`,
            }, (payload) => onUpdate(payload))
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, [classId]);
};

export const useRealtimeLeaves = (onUpdate) => {
    useEffect(() => {
        const channel = supabase
            .channel("leave-requests")
            .on("postgres_changes", {
                event: "*", schema: "public", table: "leave_requests",
            }, (payload) => onUpdate(payload))
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, []);
};
