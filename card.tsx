import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { Vote, UserPlus, FileText, CalendarClock } from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

import { ProfileService } from "@/services/profile";
import { ElectionService } from "@/services/election";
import { redirect } from "next/navigation";

export default async function StudentDashboard() {
    const profile = await ProfileService.getMyProfile();
    const settings = await ElectionService.getSettings();
    const hasVoted = await ProfileService.hasVoted();
    const candidacy = await ProfileService.getCandidacyStatus();

    const studentName = profile?.full_name || "طالب";
    const isEligible = profile?.is_eligible ?? false;
    const facultyName = "كلية التربية النوعية";
    const yearLevel = profile?.year_level || "-";
    const currentStage = settings?.current_stage || "setup";

    const STAGE_LABELS: Record<string, string> = {
        setup: "مرحلة الإعداد",
        nomination: "فتح باب الترشح",
        preliminary_lists: "إعلان الكشوف المبدئية",
        appeals_submission: "تلقي طلبات الطعون",
        appeals_review: "فحص الطعون",
        final_lists: "إعلان الكشوف النهائية",
        campaign: "الدعاية الانتخابية",
        voting_round_1: "الجولة الأولى",
        voting_runoff: "انتخابات الإعادة",
        committee_elections_faculty: "انتخابات أمناء اللجان",
        president_elections_faculty: "انتخابات رئيس الاتحاد",
        closed: "الانتخابات منتهية"
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-primary">مرحباً، {studentName}</h1>
                <p className="text-muted-foreground">أهلاً بك في بوابة الانتخابات الطلابية.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">حالة القيد</CardTitle>
                        <Badge variant={isEligible ? "default" : "destructive"}>
                            {isEligible ? "مقيّد" : "غير مقيّد"}
                        </Badge>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{facultyName}</div>
                        <p className="text-xs text-muted-foreground">السنة {yearLevel}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">حالة الانتخابات</CardTitle>
                        <CalendarClock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-secondary-foreground">
                            {STAGE_LABELS[currentStage] || currentStage}
                        </div>
                        <p className="text-xs text-muted-foreground">تابع الجدول الزمني</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">حالة التصويت</CardTitle>
                        <Vote className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{hasVoted ? "تم التصويت بنجاح" : "لم تصوت بعد"}</div>
                        <p className="text-xs text-muted-foreground">{hasVoted ? "شكراً لمشاركتك" : "صوتك أمانة، شارك الآن"}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">الترشح</CardTitle>
                        <UserPlus className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{candidacy ? ((candidacy as any).status === 'approved' ? "مرشح معتمد" : "طلبك قيد المراجعة") : "غير مرشح"}</div>
                        <p className="text-xs text-muted-foreground">{candidacy ? (candidacy as any).committee : "يمكنك تقديم طلبك خلال فترة الترشح"}</p>
                    </CardContent>
                </Card>
            </div>

            <Separator />

            <h2 className="text-2xl font-semibold">إجراءات سريعة</h2>
            <div className="grid gap-6 md:grid-cols-3">
                <Link href="/student/vote">
                    <Card className="hover:border-primary transition-colors cursor-pointer group h-full">
                        <CardHeader>
                            <Vote className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>التصويت</CardTitle>
                        </CardHeader>
                        <CardContent>
                            شارك في اختيار ممثليك في اللجان المختلفة. (متاح فقط أثناء فترة التصويت)
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/student/nominate">
                    <Card className="hover:border-primary transition-colors cursor-pointer group h-full">
                        <CardHeader>
                            <UserPlus className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>الترشح</CardTitle>
                        </CardHeader>
                        <CardContent>
                            قدم أوراق ترشحك لانتخابات الاتحاد. (متاح فقط أثناء فترة الترشح)
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/student/appeals">
                    <Card className="hover:border-primary transition-colors cursor-pointer group h-full">
                        <CardHeader>
                            <FileText className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>الطعون</CardTitle>
                        </CardHeader>
                        <CardContent>
                            تقديم طعن ضد أحد المرشحين أو متابعة حالة طعونك السابقة.
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/candidates">
                    <Card className="hover:border-primary transition-colors cursor-pointer group h-full">
                        <CardHeader>
                            <UserPlus className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>عرض المرشحين</CardTitle>
                        </CardHeader>
                        <CardContent>
                            تعرف على جميع المرشحين المعتمدين وبرامجهم الانتخابية.
                        </CardContent>
                    </Card>
                </Link>
            </div>
        </div>
    );
}
