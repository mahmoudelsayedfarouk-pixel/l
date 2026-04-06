"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, FileText, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Database } from "@/lib/supabase/database.types";

type CandidateWithProfile = Database['public']['Tables']['candidates']['Row'] & {
    profiles: {
        full_name: string;
    } | null;
};

export default function CandidatesPage() {
    const [candidates, setCandidates] = useState<CandidateWithProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient() as any;

    const fetchCandidates = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('candidates')
            .select('*, profiles(full_name)')
            .order('created_at', { ascending: false });

        if (error) {
            toast.error("فشل في تحميل قائمة المرشحين");
            console.error(error);
        } else {
            console.log(data);
            setCandidates(data as unknown as CandidateWithProfile[]);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchCandidates();
    }, []);

    const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
        const { error } = await supabase
            .from('candidates')
            .update({ status } as any)
            .eq('id', id);

        if (error) {
            toast.error("حدث خطأ أثناء تحديث الحالة");
            console.error(error);
        } else {
            toast.success(status === 'approved' ? "تم قبول المرشح" : "تم رفض المرشح");
            fetchCandidates(); // Refresh list
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-primary">إدارة المرشحين</h1>
                    <p className="text-muted-foreground">مراجعة طلبات الترشح والموافقة عليها.</p>
                </div>
                <Button>تصدير الكشف النهائي (PDF)</Button>
            </div>

            <div className="bg-white rounded-md border shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableCaption>قائمة بآخر المتقدمين للترشح</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px] text-right whitespace-nowrap">م</TableHead>
                                <TableHead className="text-right whitespace-nowrap">الاسم</TableHead>
                                <TableHead className="text-right whitespace-nowrap">اللجنة</TableHead>
                                <TableHead className="text-right whitespace-nowrap">الحالة</TableHead>
                                <TableHead className="text-right whitespace-nowrap">الملف/الوثائق</TableHead>
                                <TableHead className="text-right whitespace-nowrap">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-10">
                                        <div className="flex justify-center items-center gap-2">
                                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                            <span>جاري التحميل...</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : candidates.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                                        لا يوجد مرشحين حالياً.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                candidates.map((candidate, index) => (
                                    <TableRow key={candidate.id}>
                                        <TableCell className="font-medium">{index + 1}</TableCell>
                                        <TableCell className="whitespace-nowrap">{candidate.profiles?.full_name || "غير معروف"}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="whitespace-nowrap">{candidate.committee}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                candidate.status === 'approved' ? 'default' :
                                                    candidate.status === 'rejected' ? 'destructive' : 'secondary'
                                            } className="whitespace-nowrap">
                                                {candidate.status === 'approved' ? 'مقبول' :
                                                    candidate.status === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                {candidate.photo_url && (
                                                    <a href={candidate.photo_url} target="_blank" rel="noopener noreferrer">
                                                        <Button size="sm" variant="outline" title="عرض الصورة" className="whitespace-nowrap">
                                                            الصورة
                                                        </Button>
                                                    </a>
                                                )}
                                                {candidate.documents_url && (
                                                    <a href={candidate.documents_url} target="_blank" rel="noopener noreferrer">
                                                        <Button size="sm" variant="outline" title="عرض الوثائق" className="whitespace-nowrap">
                                                            الوثائق
                                                        </Button>
                                                    </a>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                title="عرض النبذة"
                                                onClick={() => {
                                                    alert(`النبذة التعريفية:\n\n${candidate.manifesto || 'لا توجد نبذة'}`);
                                                }}
                                            >
                                                <FileText className="h-4 w-4" />
                                            </Button>
                                            {candidate.status === 'pending' && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700"
                                                        onClick={() => updateStatus(candidate.id, 'approved')}
                                                    >
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => updateStatus(candidate.id, 'rejected')}
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
