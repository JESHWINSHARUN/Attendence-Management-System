export const attendanceCalc = {
    getPercentage: (present, total) => {
        if (total === 0) return 0;
        return Math.round((present / total) * 100);
    },

    getDaysNeeded: (present, total, target = 75) => {
        if (total === 0) return 0;
        const currentPercent = (present / total) * 100;
        if (currentPercent >= target) return 0;
        // Calculate days needed: (present + x) / (total + x) >= target/100
        const needed = Math.ceil((target * total - 100 * present) / (100 - target));
        return Math.max(0, needed);
    },

    getStatus: (percentage) => {
        if (percentage >= 75) return "safe";
        if (percentage >= 60) return "warning";
        return "danger";
    },
};
