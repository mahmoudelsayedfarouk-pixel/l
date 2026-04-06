"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Database } from "@/lib/supabase/database.types";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type CandidateWithProfile = Database['public']['Tables']['candidates']['Row'] & {
    profiles: {
        full_name: string;
    } | null;
};

export default function AppealsPage() {
    const [candidates, setCandidates] = useState<CandidateWithProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [selectedCandidate, setSelectedCandidate] = useState<string>("");
    const [appealType, setAppealType] = useState<string>("");
    const [reason, setReason] = useState("");

    const supabase = createClient() as any;
    const router = useRouter();

    useEffect(() => {
        const fetchCandidates = async () => {
            const { data, error } = await supabase
                .from('candidates')
                .select('*, profiles(full_name)')
                .eq('status', 'approved');

            if (error) {
                console.error("Error fetching candidates:", error);
                toast.error("فشل في تحميل قائمة المرشحين");
            } else {
                setCandidates(data as unknown as CandidateWithProfile[]);
            }
            setLoading(false);
        };

        fetchCandidates();
    }, []);

    const handleSubmit = async () => {
        if (!appealType || !reason) {
            toast.error("يرجى تعبئة جميع الحقول المطلوبة");
            return;
        }

        setSubmitting(true);

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            toast.error("يجب تسجيل الدخول لتقديم طعن");
            router.push('/login');
            return;
        }

        const appealData = {
            filer_id: user.id,
            candidate_id: selectedCandidate || null, // Can be null for general appeals if schema allows, otherwise ensure it's handled
            reason: `[${appealType}] ${reason}`,
            status: 'pending'
        };

        // If candidate selection is mandatory for specific types, validate here
        if (appealType !== 'other' && !selectedCandidate) {
            toast.error("يرجى اختيار المرشح المطعون ضده");
            setSubmitting(false);
            return;
        }

        const { error } = await supabase
            .from('appeals')
            .insert(appealData as any);

        if (error) {
            console.error("Appeal submission error:", error);
            toast.error("حدث خطأ أثناء تقديم الطعن");
        } else {
            toast.success("تم تقديم الطعن بنجاح وسيتم مراجعه");
            // Reset form
            setReason("");
            setAppealType("");
            setSelectedCandidate("");
        }
        setSubmitting(false);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-primary">تقديم الطعون</h1>
                <p className="text-muted-foreground">يمكنك تقديم طعن في حالة وجود مخالفة للوائح.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>نموذج الطعن</CardTitle>
                    <CardDescription>الطعون سرية ويتم فحصها من قبل اللجنة العليا للانتخابات.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>نوع الطعن <span className="text-red-500">*</span></Label>
                        <Select value={appealType} onValueChange={setAppealType}>
                            <SelectTrigger>
                                <SelectValue placeholder="اختر السبب" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="eligibility">عدم استيفاء شروط الترشح</SelectItem>
                                <SelectItem value="behavior">مخالفة قواعد الدعاية</SelectItem>
                                <SelectItem value="other">أخرى</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>اسم المرشح المطعون ضده (إن وجد)</Label>
                        <Select value={selectedCandidate} onValueChange={setSelectedCandidate}>
                            <SelectTrigger>
                                <SelectValue placeholder={loading ? "جاري التحميل..." : "اختر المرشح"} />
                            </SelectTrigger>
                            <SelectContent>
                                {candidates.map(candidate => (
                                    <SelectItem key={candidate.id} value={candidate.id}>
                                        {candidate.profiles?.full_name} ({candidate.committee})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>تفاصيل الطعن <span className="text-red-500">*</span></Label>
                        <Textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="اشرح المشكلة بالتفصيل..."
                            className="h-32"
                        />
                    </div>

                    <Button
                        variant="destructive"
                        className="w-full"
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        تقديم الطعن
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
