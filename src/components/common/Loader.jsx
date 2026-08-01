import React from "react";

const Loader = ({ text = "Loading..." }) => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a14] gap-4">
        <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-500 border-r-cyan-500 animate-spin" />
            <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-purple-500 border-l-emerald-500 animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.8s" }} />
        </div>
        <p className="text-gray-400 text-sm animate-pulse">{text}</p>
    </div>
);

export default Loader;
