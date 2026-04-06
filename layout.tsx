"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { toast } from "sonner";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [nationalId, setNationalId] = useState("");
    const [facultyId, setFacultyId] = useState("");
    const [yearLevel, setYearLevel] = useState("");
    const [department, setDepartment] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();
    const supabase = createClient();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Validation
        if (!email.endsWith("@gmail.com")) {
            setError("يجب استخدام بريد Gmail فقط (@gmail.com)");
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
            setLoading(false);
            return;
        }

        if (nationalId.length !== 14) {
            setError("الرقم القومي يجب أن يكون 14 رقم");
            setLoading(false);
            return;
        }

        if (!yearLevel || !department) {
            setError("يرجى إكمال جميع البيانات");
            setLoading(false);
            return;
        }

        try {
            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        national_id: nationalId,
                        faculty_id: facultyId,
                        year_level: yearLevel,
                        department: department,
                    },
                },
            });

            if (error) {
                throw error;
            }

            // Signup successful - redirect to OTP verification
            toast.success("تم إنشاء الحساب! يرجى إدخال كود التحقق المرسل إلى بريدك.");
            router.push(`/verify-otp?email=${encodeURIComponent(email)}`);

        } catch (err: any) {
            setError(err.message || "حدث خطأ أثناء إنشاء الحساب");
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4 py-8">
            <Link href="/" className="mb-6 flex flex-col items-center gap-2">
                <div className="h-12 w-12 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-2xl">
                    م
                </div>
                <h1 className="text-2xl font-bold text-primary text-center">كلية التربية النوعية<br />جامعة المنصورة</h1>
            </Link>

            <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
                <CardHeader className="text-center space-y-2">
                    <CardTitle className="text-2xl font-bold">إنشاء حساب طالب جديد</CardTitle>
                    <CardDescription>
                        أدخل بياناتك الصحيحة لإنشاء حساب للتصويت
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSignup} className="space-y-4">
                        {error && (
                            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="fullName">الاسم الرباعي</Label>
                            <Input
                                id="fullName"
                                type="text"
                                placeholder="محمد أحمد محمود علي"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="nationalId">الرقم القومي (14 رقم)</Label>
                            <Input
                                id="nationalId"
                                type="text"
                                placeholder="3010101..."
                                value={nationalId}
                                onChange={(e) => setNationalId(e.target.value)}
                                required
                                pattern="\d{14}"
                                title="يجب إدخال 14 رقم"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="facultyId">رقم الكارنيه (ID الجامعي)</Label>
                            <Input
                                id="facultyId"
                                type="text"
                                placeholder="20201234"
                                value={facultyId}
                                onChange={(e) => setFacultyId(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>الفرقة الدراسية</Label>
                            <Select onValueChange={setYearLevel} required>
                                <SelectTrigger className="w-full text-right" dir="rtl">
                                    <SelectValue placeholder="اختر الفرقة الدراسية" />
                                </SelectTrigger>
                                <SelectContent dir="rtl">
                                    <SelectItem value="1">الفرقة الأولى</SelectItem>
                                    <SelectItem value="2">الفرقة الثانية</SelectItem>
                                    <SelectItem value="3">الفرقة الثالثة</SelectItem>
                                    <SelectItem value="4">الفرقة الرابعة</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>القسم</Label>
                            <Select onValueChange={setDepartment} required>
                                <SelectTrigger className="w-full text-right" dir="rtl">
                                    <SelectValue placeholder="اختر القسم" />
                                </SelectTrigger>
                                <SelectContent dir="rtl">
                                    <SelectItem value="إعلام تربوي">الإعلام التربوي</SelectItem>
                                    <SelectItem value="إعداد معلم حاسب آلي">إعداد معلم الحاسب الآلي</SelectItem>
                                    <SelectItem value="علوم تربوية ونفسية">العلوم التربوية والنفسية</SelectItem>
                                    <SelectItem value="تربية فنية">التربية الفنية</SelectItem>
                                    <SelectItem value="اقتصاد منزلي">الاقتصاد المنزلي</SelectItem>
                                    <SelectItem value="تربية موسيقية">التربية الموسيقية</SelectItem>
                                    <SelectItem value="مسرح تربوي">المسرح التربوي</SelectItem>
                                    <SelectItem value="تكنولوجيا تعليم">تكنولوجيا التعليم</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">البريد الإلكتروني (Gmail فقط)</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="student@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="text-left ltr"
                                dir="ltr"
                            />
                            <p className="text-xs text-muted-foreground">يجب استخدام بريد Gmail شخصي</p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">كلمة المرور</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                dir="ltr"
                                minLength={6}
                            />
                        </div>

                        <Button type="submit" className="w-full font-bold text-lg h-12" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "إنشاء حساب"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center border-t pt-4">
                    <p className="text-sm text-muted-foreground">
                        لديك حساب بالفعل؟ <Link href="/login" className="text-primary font-bold hover:underline">سجل الدخول هنا</Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
