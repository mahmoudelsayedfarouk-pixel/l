"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, UserPlus, Vote, FileText, LogOut, GraduationCap, Users, Menu, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function StudentSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();
    const [profileName, setProfileName] = useState<string>("طالب");
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await (supabase
                    .from('profiles') as any)
                    .select('full_name')
                    .eq('id', user.id)
                    .single();
                if ((data as any)?.full_name) setProfileName((data as any).full_name);
            }
        };
        fetchProfile();
    }, [supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
    };

    const toggleMenu = () => setIsOpen(!isOpen);

    const menuItems = [
        { href: "/student/dashboard", label: "الرئيسية", icon: LayoutDashboard },
        { href: "/student/profile", label: "الملف الشخصي", icon: User },
        { href: "/student/candidates", label: "ملف المرشحين", icon: Users },
        { href: "/student/nominate", label: "الترشح", icon: UserPlus },
        { href: "/student/vote", label: "التصويت", icon: Vote },
        { href: "/student/appeals", label: "الطعون", icon: FileText },
    ];

    const SidebarContent = () => (
        <div className="flex flex-col justify-between flex-1 p-4 overflow-y-auto">
            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                        <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                            <Button
                                variant={isActive ? "secondary" : "ghost"}
                                className={cn(
                                    "w-full justify-start gap-3 font-medium",
                                    isActive && "text-primary"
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
                variant="outline"
                className="mt-auto w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={handleLogout}
            >
                <LogOut className="h-5 w-5" />
                تسجيل الخروج
            </Button>
        </div>
    );

    return (
        <>
            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-background border-b z-50 flex items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2 overflow-hidden">
                    <GraduationCap className="h-6 w-6 text-primary shrink-0" />
                    <span className="font-bold text-lg text-primary truncate max-w-[150px]">{profileName}</span>
                </Link>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={handleLogout} className="text-destructive">
                        <LogOut className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={toggleMenu}>
                        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </Button>
                </div>
            </div>

            {/* Mobile Overlay */}
            {isOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed right-0 top-0 z-50 h-screen w-64 border-l bg-background transition-transform duration-300 ease-in-out md:translate-x-0 pt-16 md:pt-0 flex flex-col",
                    isOpen ? "translate-x-0" : "translate-x-full"
                )}
            >
                <div className="hidden md:flex h-16 items-center border-b px-6">
                    <Link href="/" className="flex items-center gap-2 overflow-hidden">
                        <GraduationCap className="h-6 w-6 text-primary shrink-0" />
                        <span className="font-bold text-lg text-primary truncate">{profileName}</span>
                    </Link>
                </div>

                <SidebarContent />
            </aside>
        </>
    );
}

