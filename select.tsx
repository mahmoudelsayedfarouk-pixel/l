import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ProfileService } from "@/services/profile";
import { User, GraduationCap, Calendar, Hash, Shield, CheckCircle, XCircle, Mail, Building, Pencil } from "lucide-react";
import Link from "next/link";

export default async function ProfilePage() {
    const profile = await ProfileService.getMyProfile();

    if (!profile) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p className="text-muted-foreground">لم يتم العثور على بيانات الملف الشخصي</p>
            </div>
        );
    }

    const YEAR_LABELS: Record<number, string> = {
        1: "الأولى",
        2: "الثانية",
        3: "الثالثة",
        4: "الرابعة",
    };

    const yearDisplay = profile.year_level ? `الفرقة ${YEAR_LABELS[profile.year_level] || profile.year_level}` : "غير محدد";

    const infoItems = [
        {
            icon: User,
            label: "الاسم الكامل",
            value: profile.full_name || "غير محدد",
        },
        {
            icon: Mail,
            label: "البريد الإلكتروني",
            value: profile.email || "غير محدد",
            dir: "ltr" as const,
        },
        {
            icon: Hash,
            label: "الرقم القومي",
            value: profile.national_id || "غير محدد",
            dir: "ltr" as const,
        },
        {
            icon: GraduationCap,
            label: "رقم الكارنيه",
            value: profile.faculty_id || "غير محدد",
            dir: "ltr" as const,
        },
        {
            icon: Building,
            label: "القسم",
            value: profile.department || "غير محدد",
        },
        {
            icon: Calendar,
            label: "الفرقة الدراسية",
            value: yearDisplay,
        },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-primary">الملف الشخصي</h1>
                    <p className="text-muted-foreground">عرض بياناتك الشخصية المسجلة في النظام</p>
                </div>
                <Link href="/student/profile/edit">
                    <Button className="gap-2">
                        <Pencil className="h-4 w-4" />
                        تعديل البيانات
                    </Button>
                </Link>
            </div>

            {/* Profile Card */}
            <Card className="border-t-4 border-t-primary">
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="h-10 w-10 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl">{profile.full_name || "طالب"}</CardTitle>
                            <p className="text-muted-foreground">{profile.department || yearDisplay}</p>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Status Cards */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">حالة الأهلية</CardTitle>
                        <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            {profile.is_eligible ? (
                                <>
                                    <CheckCircle className="h-6 w-6 text-green-500" />
                                    <span className="text-lg font-semibold text-green-600">مؤهل للتصويت والترشح</span>
                                </>
                            ) : (
                                <>
                                    <XCircle className="h-6 w-6 text-red-500" />
                                    <span className="text-lg font-semibold text-red-600">غير مؤهل حالياً</span>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">الدور</CardTitle>
                        <User className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <Badge variant="secondary" className="text-base px-4 py-1">
                            {profile.role === 'admin' || profile.role === 'super_admin' ? 'مسؤول' : 'طالب'}
                        </Badge>
                    </CardContent>
                </Card>
            </div>

            <Separator />

            {/* Personal Information */}
            <div>
                <h2 className="text-xl font-semibold mb-4">البيانات الشخصية</h2>
                <Card>
                    <CardContent className="pt-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            {infoItems.map((item, index) => {
                                const Icon = item.icon;
                                return (
                                    <div key={index} className="flex items-start gap-4">
                                        <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center shrink-0">
                                            <Icon className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">{item.label}</p>
                                            <p className="font-medium" dir={item.dir}>{item.value}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Note */}
            <Card className="bg-muted/50">
                <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground text-center">
                        إذا كانت هناك بيانات غير صحيحة، يرجى التواصل مع إدارة الكلية لتعديلها.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
