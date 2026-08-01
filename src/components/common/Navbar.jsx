import React from "react";
import { Bell, Search } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const Navbar = ({ title }) => {
    const { profile } = useAuthStore();

    return (
        <header className="h-16 border-b border-white/5 bg-[#0d0d1a]/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
            <h1 className="text-xl font-display font-bold">{title}</h1>

            <div className="flex items-center gap-4">
                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/50 w-56"
                    />
                </div>

                <button className="relative p-2 rounded-lg hover:bg-white/5 transition-all">
                    <Bell size={20} className="text-gray-400" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                </button>

                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-sm font-bold">
                        {profile?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
