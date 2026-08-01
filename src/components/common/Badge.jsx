import React from "react";

const variants = {
    present: "bg-green-500/15 text-green-400 border-green-500/20",
    absent: "bg-red-500/15 text-red-400 border-red-500/20",
    od: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
    approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    rejected: "bg-red-500/15 text-red-400 border-red-500/20",
    male: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    female: "bg-pink-500/15 text-pink-400 border-pink-500/20",
    other: "bg-purple-500/15 text-purple-400 border-purple-500/20",
    admin: "bg-indigo-500/15 text-indigo-400 border-indigo-500/20",
    teacher: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    student: "bg-amber-500/15 text-amber-400 border-amber-500/20",
};

const Badge = ({ variant = "present", children }) => {
    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border capitalize ${variants[variant] || variants.present}`}>
            {children}
        </span>
    );
};

export default Badge;
