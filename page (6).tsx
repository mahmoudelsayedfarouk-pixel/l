"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();
    const supabase = createClient();

    const handlePasswordLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { data: { user }, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            if (user) {
                // Check user role
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)
                    .single() as any;

                toast.success("تم تسجيل الدخول بنجاح");

                if (profile?.role === 'admin' || profile?.role === 'super_admin') {
                    router.push("/admin/dashboard");
                } else {
                    router.push("/student/dashboard");
                }
                router.refresh();
            }
        } catch (err: any) {
            setError(err.message || "فشل تسجيل الدخول");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4">
            <Link href="/" className="mb-8 flex flex-col items-center gap-2 text-center">
                <div className="h-12 w-12 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-2xl">
                    م
                </div>
                <h1 className="text-2xl font-bold text-primary">كلية التربية النوعية<br />جامعة المنصورة</h1>
            </Link>

            <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
                <CardHeader className="text-center space-y-2">
                    <CardTitle className="text-2xl font-bold">تسجيل الدخول</CardTitle>
                    <CardDescription>
                        أدخل البريد الإلكتروني وكلمة المرور
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && (
                        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md flex items-center gap-2 mb-4">
                            <AlertCircle className="h-4 w-4" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handlePasswordLogin} className="space-y-4">
                        <div className="space-y-2 text-right">
                            <Label htmlFor="email">البريد الإلكتروني</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="student@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="text-left"
                                dir="ltr"
                            />
                        </div>

                        <div className="space-y-2 text-right">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">كلمة المرور</Label>
                                <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                                    نسيت كلمة المرور؟
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="text-left"
                                dir="ltr"
                            />
                        </div>

                        <Button type="submit" className="w-full font-bold text-lg h-12" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "دخول"}
                        </Button>
                    </form>
                </CardContent>
                <div className="px-6 pb-6 pt-2 border-t mt-4">
                    <p className="text-sm text-muted-foreground text-center">
                        ليس لديك حساب؟{" "}
                        <Link href="/signup" className="text-primary font-bold hover:underline">
                            إنشاء حساب جديد
                        </Link>
                    </p>
                </div>
            </Card>

            <div className="mt-8 w-full max-w-md p-4 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm">
                <h3 className="text-sm font-bold text-yellow-800 mb-3 text-center">أدوات التطوير: دخول سريع</h3>
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        size="sm"
                        className="bg-white border-yellow-300 hover:bg-yellow-100 text-xs"
                        onClick={() => {
                            setEmail("student@gmail.com");
                            setPassword("123456");
                        }}
                    >
                        حساب طالب تجريبي
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="bg-white border-yellow-300 hover:bg-yellow-100 text-xs"
                        onClick={() => {
                            setEmail("admin@gmail.com");
                            setPassword("123456");
                        }}
                    >
                        حساب أدمن تجريبي
                    </Button>
                </div>
            </div>
        </div>
    );
}
