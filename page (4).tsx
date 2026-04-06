"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle, ArrowRight, CheckCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
    const [step, setStep] = useState<"email" | "otp" | "password">("email");
    const [email, setEmail] = useState("");
    const [otpCode, setOtpCode] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();
    const supabase = createClient();

    const handleSendResetCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email);

            if (error) throw error;

            toast.success("تم إرسال كود استعادة كلمة المرور");
            setStep("otp");
        } catch (err: any) {
            setError(err.message || "فشل إرسال الكود");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.verifyOtp({
                email,
                token: otpCode,
                type: 'recovery'
            });

            if (error) throw error;

            toast.success("تم التحقق من الكود");
            setStep("password");
        } catch (err: any) {
            setError("كود التحقق غير صحيح أو انتهت صلاحيته");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (newPassword.length < 6) {
            setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
            setLoading(false);
            return;
        }

        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (error) throw error;

            toast.success("تم تغيير كلمة المرور بنجاح");
            router.push("/login"); // Redirect to login after success
        } catch (err: any) {
            setError(err.message || "فشل تغيير كلمة المرور");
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
                    <CardTitle className="text-2xl font-bold">استعادة كلمة المرور</CardTitle>
                    <CardDescription>
                        {step === "email" && "أدخل بريدك الإلكتروني لاستلام كود التحقق"}
                        {step === "otp" && `أدخل الكود المرسل إلى ${email}`}
                        {step === "password" && "أدخل كلمة المرور الجديدة"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && (
                        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md flex items-center gap-2 mb-4">
                            <AlertCircle className="h-4 w-4" />
                            {error}
                        </div>
                    )}

                    {step === "email" && (
                        <form onSubmit={handleSendResetCode} className="space-y-4">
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
                            <Button type="submit" className="w-full font-bold text-lg h-12" disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "إرسال الكود"}
                            </Button>
                        </form>
                    )}

                    {step === "otp" && (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <div className="space-y-2 text-center">
                                <Label htmlFor="otp-code">كود التحقق (6 أرقام)</Label>
                                <Input
                                    id="otp-code"
                                    type="text"
                                    placeholder="123456"
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value)}
                                    required
                                    className="text-center text-2xl tracking-[0.5em] font-bold h-14"
                                    maxLength={6}
                                />
                                <p className="text-xs text-muted-foreground mt-2">
                                    لم يصلك الكود؟
                                    <button
                                        type="button"
                                        className="text-primary font-bold hover:underline mx-1"
                                        onClick={handleSendResetCode} // Resend logic is same as initial request
                                        disabled={loading}
                                    >
                                        إعادة إرسال
                                    </button>
                                </p>
                            </div>
                            <Button type="submit" className="w-full font-bold text-lg h-12" disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "تحقق"}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full"
                                onClick={() => setStep("email")}
                                disabled={loading}
                            >
                                تغيير البريد الإلكتروني
                            </Button>
                        </form>
                    )}

                    {step === "password" && (
                        <form onSubmit={handleUpdatePassword} className="space-y-4">
                            <div className="space-y-2 text-right">
                                <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
                                <Input
                                    id="new-password"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="text-left"
                                    dir="ltr"
                                    minLength={6}
                                />
                            </div>
                            <Button type="submit" className="w-full font-bold text-lg h-12" disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "حفظ كلمة المرور"}
                            </Button>
                        </form>
                    )}
                </CardContent>
                <div className="px-6 pb-6 pt-2 border-t mt-4">
                    <Link href="/login" className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                        <ArrowRight className="h-4 w-4" />
                        العودة لتسجيل الدخول
                    </Link>
                </div>
            </Card>
        </div>
    );
}
