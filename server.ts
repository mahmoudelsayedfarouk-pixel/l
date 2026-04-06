"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container flex h-16 items-center justify-between px-4 md:px-8">
                <Link href="/" className="flex items-center gap-2">
                    <GraduationCap className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                    <div className="flex flex-col">
                        <span className="font-bold text-lg md:text-xl leading-none text-primary">نظام التصويت</span>
                        <span className="text-[10px] md:text-xs text-muted-foreground hidden sm:inline-block">كلية التربية النوعية - جامعة المنصورة</span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-6">
                    <Link href="/candidates" className="text-sm font-medium hover:text-primary transition-colors">
                        ملف المرشحين
                    </Link>
                    <Link href="/results" className="text-sm font-medium hover:text-primary transition-colors">
                        النتائج
                    </Link>
                    <Link href="/rules" className="text-sm font-medium hover:text-primary transition-colors">
                        القوانين واللوائح
                    </Link>
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    className="md:hidden p-2 text-primary hover:bg-muted rounded-md transition-colors"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>

            {/* Mobile Navigation Menu */}
            {isMenuOpen && (
                <div className="md:hidden absolute top-16 left-0 right-0 border-b bg-background shadow-lg animate-in slide-in-from-top-2">
                    <div className="container flex flex-col gap-4 p-6">
                        <Link
                            href="/candidates"
                            className="text-base font-medium hover:text-primary transition-colors p-2 rounded-md hover:bg-muted"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            ملف المرشحين
                        </Link>
                        <Link
                            href="/results"
                            className="text-base font-medium hover:text-primary transition-colors p-2 rounded-md hover:bg-muted"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            النتائج
                        </Link>
                        <Link
                            href="/rules"
                            className="text-base font-medium hover:text-primary transition-colors p-2 rounded-md hover:bg-muted"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            القوانين واللوائح
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}

