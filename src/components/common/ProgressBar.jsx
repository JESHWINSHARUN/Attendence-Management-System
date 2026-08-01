import React, { useEffect, useRef } from "react";
import { gsap } from "@/animations/gsap.config";

const ProgressBar = ({ value = 0, max = 100, showLabel = true }) => {
    const barRef = useRef(null);
    const percentage = Math.min(Math.round((value / max) * 100), 100);

    const getColor = (p) => {
        if (p >= 75) return "from-green-500 to-emerald-400";
        if (p >= 60) return "from-yellow-500 to-amber-400";
        return "from-red-500 to-rose-400";
    };

    useEffect(() => {
        if (barRef.current) {
            gsap.fromTo(barRef.current,
                { width: "0%" },
                { width: `${percentage}%`, duration: 1.2, ease: "power2.out", delay: 0.3 }
            );
        }
    }, [percentage]);

    return (
        <div className="flex items-center gap-3">
            <div className="flex-1 h-2.5 bg-white/5 rounded-full overflow-hidden">
                <div ref={barRef} className={`h-full rounded-full bg-gradient-to-r ${getColor(percentage)}`} style={{ width: 0 }} />
            </div>
            {showLabel && (
                <span className={`text-xs font-mono font-bold min-w-[40px] text-right ${percentage >= 75 ? "text-green-400" : percentage >= 60 ? "text-yellow-400" : "text-red-400"
                    }`}>
                    {percentage}%
                </span>
            )}
        </div>
    );
};

export default ProgressBar;
