import React, { useEffect, useRef } from "react";
import { gsap } from "@/animations/gsap.config";

const StatCard = ({ icon: Icon, label, value, color = "indigo", delay = 0 }) => {
    const cardRef = useRef(null);
    const valueRef = useRef(null);

    const colorMap = {
        indigo: "from-indigo-500/20 to-indigo-600/5 border-indigo-500/20 text-indigo-400",
        emerald: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/20 text-emerald-400",
        amber: "from-amber-500/20 to-amber-600/5 border-amber-500/20 text-amber-400",
        red: "from-red-500/20 to-red-600/5 border-red-500/20 text-red-400",
        blue: "from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-400",
        cyan: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20 text-cyan-400",
    };

    useEffect(() => {
        gsap.fromTo(cardRef.current,
            { y: 60, opacity: 0, scale: 0.9, rotationX: 20 },
            { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 0.7, delay, ease: "back.out(1.2)", transformPerspective: 1200 }
        );

        // Count up animation
        const numVal = parseInt(value);
        if (!isNaN(numVal) && valueRef.current) {
            const obj = { val: 0 };
            gsap.to(obj, {
                val: numVal,
                duration: 1.5,
                delay: delay + 0.3,
                ease: "power2.out",
                onUpdate: () => {
                    if (valueRef.current) {
                        valueRef.current.textContent = Math.round(obj.val);
                    }
                },
            });
        }
    }, [value, delay]);

    return (
        <div
            ref={cardRef}
            className={`bg-gradient-to-br ${colorMap[color]} border rounded-2xl p-6 hover:scale-[1.02] transition-transform duration-300 cursor-default`}
            style={{ transformPerspective: 1000 }}
        >
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-white/5`}>
                    {Icon && <Icon size={22} />}
                </div>
            </div>
            <p ref={valueRef} className="text-3xl font-display font-bold">{value}</p>
            <p className="text-sm text-gray-400 mt-1">{label}</p>
        </div>
    );
};

export default StatCard;
