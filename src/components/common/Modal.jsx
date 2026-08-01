import React, { useEffect, useRef } from "react";
import { gsap } from "@/animations/gsap.config";
import { X } from "lucide-react";

const Modal = ({ isOpen, onClose, title, children, size = "md" }) => {
    const overlayRef = useRef(null);
    const modalRef = useRef(null);

    const sizeClasses = {
        sm: "max-w-sm",
        md: "max-w-lg",
        lg: "max-w-2xl",
        xl: "max-w-4xl",
    };

    useEffect(() => {
        if (isOpen && modalRef.current) {
            gsap.fromTo(modalRef.current,
                { scale: 0.8, opacity: 0, rotationX: 10, transformPerspective: 800 },
                { scale: 1, opacity: 1, rotationX: 0, duration: 0.4, ease: "back.out(1.7)" }
            );
            gsap.fromTo(overlayRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.3 }
            );
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div ref={overlayRef} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div ref={modalRef} className={`relative w-full ${sizeClasses[size]} glass-card p-6 z-10 max-h-[85vh] overflow-y-auto`}>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-display font-bold">{title}</h2>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-all">
                        <X size={20} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

export default Modal;
