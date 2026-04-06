"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState, ChangeEvent } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Database } from "@/lib/supabase/database.types";
import { CandidateService } from "@/services/candidate";

export default function NominatePage() {
    const supabase = createClient();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [checkingStatus, setCheckingStatus] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [existingCandidacy, setExistingCandidacy] = useState<any>(null);
    const [formData, setFormData] = useState({
        committee: "" as Database['public']['Tables']['candidates']['Row']['committee'],
        manifesto: "",
        photo_url: "",
        documents_url: "",
    });

    const COMMITTEE_LABELS: Record<string, string> = {
        president: "رئيس اتحاد الطلاب",
        vice_president: "نائب رئيس اتحاد الطلاب",
        families: "لجنة الأسر",
        sports: "النشاط الرياضي",
        cultural: "النشاط الثقافي",
        artistic: "النشاط الفني",
        scouts: "الجوالة والخدمة العامة",
        social: "النشاط الاجتماعي والرحلات",
        scientific: "النشاط العلمي والتكنولوجي"
    };

    const STATUS_LABELS: Record<string, { text: string; color: string }> = {
        pending: { text: "قيد المراجعة", color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
        approved: { text: "مقبول ✅", color: "bg-green-100 text-green-800 border-green-300" },
        rejected: { text: "مرفوض ❌", color: "bg-red-100 text-red-800 border-red-300" },
        disqualified: { text: "مستبعد", color: "bg-gray-100 text-gray-800 border-gray-300" }
    };

    useEffect(() => {
        const checkUserAndCandidacy = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUserId(user.id);

                // Check if already a candidate
                const { data: candidacy } = await supabase
                    .from('candidates')
                    .select('*')
                    .eq('profile_id', user.id)
                    .maybeSingle();

                if (candidacy) {
                    setExistingCandidacy(candidacy);
                }
            }
            setCheckingStatus(false);
        };
        checkUserAndCandidacy();
    }, [supabase]);

    const handleSubmit = async () => {
        if (!formData.committee || !formData.manifesto || !formData.photo_url || !formData.documents_url) {
            toast.error("يرجى ملء جميع الحقول المطلوبة");
            return;
        }

        setLoading(true);
        try {
            await CandidateService.nominate({
                profile_id: userId!,
                committee: formData.committee,
                manifesto: formData.manifesto,
                photo_url: formData.photo_url,
                documents_url: formData.documents_url,
                status: 'pending'
            });
            toast.success("تم إرسال طلب الترشح بنجاح");
            router.push('/student/dashboard');
        } catch (error: any) {
            if (error.code === '23505') {
                toast.error("لقد قمت بالتقديم بالفعل");
            } else {
                toast.error("حدث خطأ أثناء إرسال الطلب: " + error.message);
                console.error(error);
            }
        } finally {
            setLoading(false);
        }
    };

    // Show loading while checking status
    if (checkingStatus) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    // If already nominated, show status instead of form
    if (existingCandidacy) {
        const status = STATUS_LABELS[existingCandidacy.status] || STATUS_LABELS.pending;
        return (
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-primary">حالة الترشح</h1>
                    <p className="text-muted-foreground">لقد قمت بالتقديم مسبقاً ولا يمكن التقديم مرة أخرى.</p>
                </div>

                <Card className="border-2 border-primary">
                    <CardHeader>
                        <CardTitle className="text-2xl">طلب الترشح الخاص بك</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-muted-foreground">المنصب/اللجنة</Label>
                                <p className="text-xl font-bold">{COMMITTEE_LABELS[existingCandidacy.committee] || existingCandidacy.committee}</p>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">حالة الطلب</Label>
                                <div className={`inline-block px-4 py-2 rounded-lg border text-lg font-bold ${status.color}`}>
                                    {status.text}
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label className="text-muted-foreground">البرنامج الانتخابي</Label>
                            <div className="bg-slate-50 p-4 rounded-lg mt-2">
                                <p className="whitespace-pre-wrap">{existingCandidacy.manifesto}</p>
                            </div>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 p-4 rounded-md text-sm text-blue-800">
                            <strong>ملاحظة:</strong> لا يمكن تعديل طلب الترشح بعد الإرسال. في حال وجود مشكلة، تواصل مع شؤون الطلاب.
                        </div>

                        <Button variant="outline" className="w-full" onClick={() => router.push('/student/dashboard')}>
                            العودة للوحة التحكم
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-primary">استمارة الترشح</h1>
                <p className="text-muted-foreground">املأ البيانات التالية للتقديم على عضوية اتحاد طلاب الكلية أو منصب الرئيس.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>بيانات الترشح</CardTitle>
                    <CardDescription>برجاء التأكد من صحة البيانات قبل الإرسال.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label>المنصب / اللجنة المترشح لها</Label>
                        <Select onValueChange={(v) => setFormData({ ...formData, committee: v as any })}>
                            <SelectTrigger>
                                <SelectValue placeholder="اختر اللجنة أو المنصب" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="president">رئيس اتحاد طلاب الكلية</SelectItem>
                                <SelectItem value="vice_president">نائب رئيس اتحاد طلاب الكلية</SelectItem>
                                <SelectItem value="families">لجنة الأسر</SelectItem>
                                <SelectItem value="sports">النشاط الرياضي</SelectItem>
                                <SelectItem value="cultural">النشاط الثقافي</SelectItem>
                                <SelectItem value="artistic">النشاط الفني</SelectItem>
                                <SelectItem value="scouts">الجوالة والخدمة العامة</SelectItem>
                                <SelectItem value="social">النشاط الاجتماعي والرحلات</SelectItem>
                                <SelectItem value="scientific">النشاط العلمي والتكنولوجي</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>النبذة التعريفية والبرنامج الانتخابي</Label>
                        <Textarea
                            placeholder="اكتب نبذة مختصرة عنك وعن أهدافك وخطتك..."
                            className="h-32"
                            value={formData.manifesto}
                            onChange={(e) => setFormData({ ...formData, manifesto: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>رابط الصورة الشخصية</Label>
                            <Input
                                type="url"
                                placeholder="https://..."
                                dir="ltr"
                                className="text-left"
                                value={formData.photo_url}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, photo_url: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>رابط مستندات التقديم (Google Drive/OneDrive)</Label>
                            <Input
                                type="url"
                                placeholder="https://..."
                                dir="ltr"
                                className="text-left"
                                value={formData.documents_url}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, documents_url: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md text-sm text-yellow-800">
                        <strong>تنبيه:</strong> الترشح متاح لمنصب واحد فقط. بمجرد إرسال الطلب لا يمكن تعديله إلا بعد مراجعة شؤون الطلاب.
                    </div>

                    <Button
                        className="w-full text-lg py-6"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                جاري الإرسال...
                            </>
                        ) : "إرسال طلب الترشح"}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
