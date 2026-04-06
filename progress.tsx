"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, AlertCircle, ArrowRight, Save } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function EditProfilePage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [fullName, setFullName] = useState("");
    const [nationalId, setNationalId] = useState("");
    const [facultyId, setFacultyId] = useState("");
    const [yearLevel, setYearLevel] = useState("");
    const [department, setDepartment] = useState("");

    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    router.push("/login");
                    return;
                }

                const { data: profile } = await (supabase
                    .from('profiles') as any)
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (profile) {
                    setFullName(profile.full_name || "");
                    setNationalId(profile.national_id || "");
                    setFacultyId(profile.faculty_id || "");
                    setYearLevel(profile.year_level?.toString() || "");
                }

                // Get department from user metadata
                setDepartment(user.user_metadata?.department || "");

            } catch (err) {
                console.error("Error fetching profile:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [supabase, router]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);

        // Validation
        if (nationalId && nationalId.length !== 14) {
            setError("الرقم القومي يجب أن يكون 14 رقم");
            setSaving(false);
            return;
        }

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("غير مسجل الدخول");

            // Update profile table
            const { error: profileError } = await (supabase
                .from('profiles') as any)
                .update({
                    full_name: fullName,
                    national_id: nationalId,
                    faculty_id: facultyId,
                    year_level: yearLevel ? parseInt(yearLevel) : null,
                })
                .eq('id', user.id);

            if (profileError) throw profileError;

            // Update user metadata for department
            const { error: metaError } = await supabase.auth.updateUser({
                data: { department }
            });

            if (metaError) throw metaError;

            toast.success("تم حفظ التغييرات بنجاح");
            router.push("/student/profile");
            router.refresh();

        } catch (err: any) {
            setError(err.message || "حدث خطأ أثناء حفظ البيانات");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/student/profile">
                    <Button variant="ghost" size="icon">
                        <ArrowRight className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-primary">تعديل البيانات</h1>
                    <p className="text-muted-foreground">قم بتحديث بياناتك الشخصية</p>
                </div>
            </div>

            <Card className="border-t-4 border-t-primary">
                <CardHeader>
                    <CardTitle>البيانات الشخصية</CardTitle>
                    <CardDescription>يمكنك تعديل بياناتك هنا</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSave} className="space-y-6">
                        {error && (
                            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="fullName">الاسم الكامل</Label>
                                <Input
                                    id="fullName"
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="محمد أحمد محمود علي"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nationalId">الرقم القومي (14 رقم)</Label>
                                <Input
                                    id="nationalId"
                                    type="text"
                                    value={nationalId}
                                    onChange={(e) => setNationalId(e.target.value)}
                                    placeholder="30101011234567"
                                    dir="ltr"
                                    pattern="\d{14}"
                                    maxLength={14}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="facultyId">رقم الكارنيه</Label>
                                <Input
                                    id="facultyId"
                                    type="text"
                                    value={facultyId}
                                    onChange={(e) => setFacultyId(e.target.value)}
                                    placeholder="20201234"
                                    dir="ltr"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>الفرقة الدراسية</Label>
                                <Select value={yearLevel} onValueChange={setYearLevel}>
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

                            <div className="space-y-2 md:col-span-2">
                                <Label>القسم</Label>
                                <Select value={department} onValueChange={setDepartment}>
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
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Button type="submit" className="font-bold" disabled={saving}>
                                {saving ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        جاري الحفظ...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        حفظ التغييرات
                                    </>
                                )}
                            </Button>
                            <Link href="/student/profile">
                                <Button type="button" variant="outline">
                                    إلغاء
                                </Button>
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
