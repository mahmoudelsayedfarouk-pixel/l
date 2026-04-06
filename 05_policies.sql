"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Users, FileWarning, BarChart3, LogOut, ShieldCheck, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

export function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
    };

    const menuItems = [
        { href: "/admin/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
        { href: "/admin/candidates", label: "إدارة المرشحين", icon: Users },
        { href: "/admin/appeals", label: "الطعون والشكاوى", icon: FileWarning },
        { href: "/admin/users", label: "إدارة الصلاحيات", icon: ShieldCheck },
        { href: "/admin/reports", label: "النتائج والتقارير", icon: BarChart3 },
    ];

    const toggleMenu = () => setIsOpen(!isOpen);

    const SidebarContent = () => (
        <div className="flex flex-col justify-between h-full p-4">
            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                        <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                            <Button
                                variant="ghost"
                                className={cn(
                                    "w-full justify-start gap-3 font-medium hover:bg-white/10 hover:text-white",
                                    isActive && "bg-white/20 text-white"
                                )}
                            >
                                <Icon className="h-5 w-5" />
                                {item.label}
                            </Button>
                        </Link>
                    );
                })}
            </nav>

            <Button
                variant="ghost"
                className="mt-auto w-full justify-start gap-3 text-red-200 hover:bg-red-900/50 hover:text-red-100"
                onClick={handleLogout}
            >
                <LogOut className="h-5 w-5" />
                تسجيل الخروج
            </Button>
        </div>
    );

    return (
        <>
            {/* Mobile Header & Toggle */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-primary z-50 flex items-center justify-between px-4 shadow-md">
                <Link href="/admin/dashboard" className="flex items-center gap-2 text-primary-foreground">
                    <ShieldCheck className="h-6 w-6" />
                    <span className="font-bold text-lg">نظام الكلية</span>
                </Link>
                <Button variant="ghost" size="icon" onClick={toggleMenu} className="text-primary-foreground hover:bg-white/10">
                    {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
            </div>

            {/* Mobile Overlay */}
            {isOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
            )}

            {/* Sidebar Container */}
            <aside
                className={cn(
                    "fixed right-0 top-0 z-50 h-screen w-64 border-l bg-primary text-primary-foreground transition-transform duration-300 ease-in-out md:translate-x-0 pt-16 md:pt-0",
                    isOpen ? "translate-x-0" : "translate-x-full"
                )}
            >
                <div className="hidden md:flex h-16 items-center border-b border-primary-foreground/10 px-6">
                    <Link href="/admin/dashboard" className="flex items-center gap-2">
                        <ShieldCheck className="h-6 w-6 text-secondary" />
                        <span className="font-bold text-lg">نظام إدارة الكلية</span>
                    </Link>
                </div>

                <SidebarContent />
            </aside>
        </>
    );
}

