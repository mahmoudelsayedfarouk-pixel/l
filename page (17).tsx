"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Users, Vote, AlertTriangle, CheckCircle, Loader2, Trash2, Calendar, FileText, Settings, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Database } from "@/lib/supabase/database.types";
import { AdminService } from "@/services/admin";
import { ElectionService } from "@/services/election";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalVotes: 0,
        pendingAppeals: 0,
        totalCandidates: 0,
        quorumPercentage: 0,
        quorumTarget: 50,
        currentStage: "setup" as Database['public']['Tables']['election_settings']['Row']['current_stage']
    });
    const [loading, setLoading] = useState(true);
    const [resetting, setResetting] = useState(false);
    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const [counts, settings, quorum] = await Promise.all([
                AdminService.getDashboardCounts(),
                ElectionService.getSettings(),
                ElectionService.getQuorumStats()
            ]);

            setStats({
                ...counts,
                quorumPercentage: Math.round((quorum as any).turnout_percentage || 0),
                quorumTarget: settings.round_1_quorum_target || 50,
                currentStage: settings.current_stage || "setup"
            });
        } catch (e) {
            console.error("Unexpected error:", e);
            toast.error("حدث خطأ أثناء تحميل الإحصائيات");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const updateStage = async (newStage: any) => {
        try {
            await ElectionService.updateStage(newStage);
            toast.success("تم تحديث مرحلة الانتخابات");
            fetchStats();
        } catch (error) {
            toast.error("حدث خطأ أثناء تحديث المرحلة");
        }
    };

    const handleResetElection = async () => {
        setResetting(true);
        try {
            await ElectionService.resetElection();
            toast.success("تم إعادة تعيين النظام بنجاح");
            setIsResetDialogOpen(false);
            fetchStats();
        } catch (error) {
            toast.error("فشل في إعادة تعيين الانتخابات");
        } finally {
            setResetting(false);
        }
    };

    const STAGE_LABELS: Record<string, string> = {
        setup: "مرحلة الإعداد",
        nomination: "فتح باب الترشح وتقديم الاستمارات",
        preliminary_lists: "إعلان الكشوف المبدئية",
        appeals_submission: "تلقي طلبات الطعون",
        appeals_review: "فحص الطعون",
        final_lists: "إعلان الكشوف النهائية",
        campaign: "الدعاية الانتخابية",
        voting_round_1: "انتخابات الجولة الأولى والفرز وإعلان النتائج",
        voting_runoff: "انتخابات الإعادة",
        committee_elections_faculty: "انتخابات أمناء اللجان ومساعديهم على مستوى الكلية",
        president_elections_faculty: "انتخابات رئيس الاتحاد ونائبه على مستوى الكلية",
        closed: "الانتخابات منتهية"
    };

    if (loading) {
        return <div className="flex justify-center p-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-primary">نظام انتخابات الكلية</h1>
                    <p className="text-muted-foreground">إدارة العملية الانتخابية لاتحاد طلاب الكلية.</p>
                </div>

                <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
                    <DialogTrigger asChild>
                        <Button variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            بدء انتخابات جديدة
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="text-destructive flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5" />
                                تحذير: إجراء لا يمكن التراجع عنه
                            </DialogTitle>
                            <DialogDescription className="pt-2">
                                هل أنت متأكد أنك تريد بدء انتخابات جديدة؟
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-2 text-sm">
                            <strong>سيتم حذف جميع البيانات التالية نهائياً:</strong>
                            <ul className="list-disc list-inside mt-2 text-muted-foreground">
                                <li>جميع المرشحين وقوائم اللجان.</li>
                                <li>جميع الأصوات المسجلة.</li>
                                <li>جميع الطعون المقدمة.</li>
                                <li>إعادة حالة النظام إلى مرحلة الإعداد.</li>
                            </ul>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsResetDialogOpen(false)}>إلغاء</Button>
                            <Button variant="destructive" onClick={handleResetElection} disabled={resetting}>
                                {resetting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                نعم، أريد بدء انتخابات جديدة
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
                <Card className="bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي الطلاب</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalStudents}</div>
                        <p className="text-xs text-muted-foreground">طلاب مقيدين بالنظام</p>
                    </CardContent>
                </Card>
                <Card className="bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي المرشحين</CardTitle>
                        <BadgeCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{stats.totalCandidates}</div>
                        <p className="text-xs text-muted-foreground">متقدم لجميع اللجان</p>
                    </CardContent>
                </Card>
                <Card className="bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">الأصوات المسجلة</CardTitle>
                        <Vote className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.totalVotes}</div>
                        <p className="text-xs text-muted-foreground">مشاركة فعلية</p>
                    </CardContent>
                </Card>
                <Card className="bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">الطعون المعلقة</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{stats.pendingAppeals}</div>
                        <p className="text-xs text-muted-foreground">طلب بانتظار المراجعة</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
                <Card className="col-span-1 md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            التحكم بالمراحل الزمنية
                        </CardTitle>
                        <CardDescription>انقل العملية الانتخابية إلى المرحلة التالية</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-50 rounded-lg border gap-4">
                            <div>
                                <p className="text-sm text-muted-foreground font-medium mb-1">المرحلة الحالية</p>
                                <Badge variant="secondary" className="text-lg py-1 px-4">
                                    {STAGE_LABELS[stats.currentStage] || stats.currentStage}
                                </Badge>
                            </div>
                            <Select onValueChange={updateStage} value={stats.currentStage}>
                                <SelectTrigger className="w-full sm:w-[300px]">
                                    <SelectValue placeholder="اختر المرحلة" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(STAGE_LABELS).map(([value, label]) => (
                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <h3 className="font-bold flex items-center gap-2 text-primary">
                                    <BadgeCheck className="h-4 w-4" /> إجراءات سريعة
                                </h3>
                                <div className="space-y-2">
                                    <Button variant="outline" className="w-full justify-start" onClick={() => updateStage('preliminary_lists')}>إعلان الكشوف المبدئية</Button>
                                    <Button variant="outline" className="w-full justify-start" onClick={() => updateStage('final_lists')}>إعلان الكشوف النهائية</Button>
                                    <Button variant="outline" className="w-full justify-start text-destructive hover:bg-destructive hover:text-white" onClick={() => setIsResetDialogOpen(true)}>تصفير قاعدة البيانات</Button>
                                </div>
                            </div>
                            <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-800 border border-blue-200">
                                <h4 className="font-bold mb-2 flex items-center gap-2">
                                    <Settings className="h-4 w-4" /> تنبيه تقني
                                </h4>
                                <p>عند تغيير المرحلة، سيتغير ما يمكن للطلاب رؤيته على واجهاتهم بشكل تلقائي. يرجى مراجعة الجدول الزمني المعتمد من عمادة الكلية.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                            نصاب الحضور
                            <span className="text-xs md:text-sm font-normal text-muted-foreground">المستهدف: {stats.quorumTarget}%</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center pt-2">
                        <div className="relative w-40 h-40 md:w-48 md:h-48 flex items-center justify-center rounded-full border-[10px] md:border-[12px] border-slate-100 mb-6">
                            <div className="text-center">
                                <span className="text-4xl md:text-5xl font-extrabold block text-primary">{stats.quorumPercentage}%</span>
                                <span className="text-[10px] md:text-xs text-muted-foreground">نسبة مشاركة فعلية</span>
                            </div>
                        </div>
                        <Progress value={stats.quorumPercentage} className="h-2 w-full" />
                        <p className="mt-4 text-xs md:text-sm text-center text-muted-foreground italic">
                            {stats.quorumPercentage >= stats.quorumTarget
                                ? "✅ اكتمل النصاب القانوني للجولة الأولى"
                                : "⚠️ بانتظار وصول النصاب للأغلبية المطلقة"}
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
