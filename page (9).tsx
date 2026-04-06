"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle, CheckCircle, Mail } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function VerifyOTPPage() {
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [countdown, setCountdown] = useState(0);

    const inputRef = useRef<HTMLInputElement | null>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "";
    const supabase = createClient();

    // Countdown timer for resend button
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Only allow numbers
        const value = e.target.value.replace(/\D/g, "");
        setOtp(value);
        setError(null);
    };

    const handleVerify = async () => {
        if (otp.length < 6) {
            setError("يرجى إدخال كود التحقق الكامل");
            return;
        }

        if (!email) {
            setError("البريد الإلكتروني غير موجود. يرجى العودة للتسجيل.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.verifyOtp({
                email,
                token: otp,
                type: "signup",
            });

            if (error) throw error;

            toast.success("تم تفعيل الحساب بنجاح! يمكنك الآن تسجيل الدخول.");
            router.push("/login");

        } catch (err: any) {
            setError(err.message || "الكود غير صحيح. يرجى المحاولة مرة أخرى.");
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!email || countdown > 0) return;

        setResending(true);
        setError(null);

        try {
            const { error } = await supabase.auth.resend({
                type: "signup",
                email,
            });

            if (error) throw error;

            toast.success("تم إرسال كود جديد إلى بريدك الإلكتروني");
            setCountdown(60); // 60 seconds cooldown
            setOtp("");
            inputRef.current?.focus();

        } catch (err: any) {
            setError(err.message || "فشل إرسال الكود. يرجى المحاولة لاحقاً.");
        } finally {
            setResending(false);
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
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <Mail className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-bold">تأكيد البريد الإلكتروني</CardTitle>
                    <CardDescription className="text-base">
                        تم إرسال كود التحقق إلى
                        <br />
                        <span className="font-semibold text-foreground" dir="ltr">{email || "بريدك الإلكتروني"}</span>
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {error && (
                        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* OTP Input - Single field for any length */}
                    <div className="space-y-2">
                        <Input
                            ref={inputRef}
                            type="text"
                            inputMode="numeric"
                            placeholder="أدخل كود التحقق"
                            value={otp}
                            onChange={handleChange}
                            className="h-14 text-center text-2xl font-bold tracking-widest border-2 focus:border-primary"
                            disabled={loading}
                            dir="ltr"
                        />
                        <p className="text-xs text-muted-foreground text-center">
                            أدخل الكود المرسل إلى بريدك الإلكتروني
                        </p>
                    </div>

                    <Button
                        onClick={handleVerify}
                        className="w-full font-bold text-lg h-12"
                        disabled={loading || otp.length < 6}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                جاري التحقق...
                            </>
                        ) : (
                            <>
                                <CheckCircle className="mr-2 h-5 w-5" />
                                تأكيد الحساب
                            </>
                        )}
                    </Button>

                    <div className="text-center space-y-2">
                        <p className="text-sm text-muted-foreground">
                            لم تستلم الكود؟
                        </p>
                        <Button
                            variant="ghost"
                            onClick={handleResend}
                            disabled={resending || countdown > 0}
                            className="text-primary font-semibold"
                        >
                            {resending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    جاري الإرسال...
                                </>
                            ) : countdown > 0 ? (
                                `إعادة الإرسال بعد ${countdown} ثانية`
                            ) : (
                                "إعادة إرسال الكود"
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-6 text-center">
                <Link href="/signup" className="text-sm text-muted-foreground hover:text-primary">
                    ← العودة للتسجيل
                </Link>
            </div>
        </div>
    );
}
