"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, FileText, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Database } from "@/lib/supabase/database.types";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type AppealWithDetails = Database['public']['Tables']['appeals']['Row'] & {
    profiles: { full_name: string } | null; // filer
    candidates: { profiles: { full_name: string } | null } | null; // candidate
};

export default function AdminAppealsPage() {
    const [appeals, setAppeals] = useState<AppealWithDetails[]>([]);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState("");
    const [selectedAppeal, setSelectedAppeal] = useState<string | null>(null);
    const [actionType, setActionType] = useState<'approved' | 'rejected' | null>(null);

    const supabase = createClient() as any;

    const fetchAppeals = async () => {
        setLoading(true);
        // Supabase join syntax: 
        // We need filer's name from profiles
        // We need candidate's name (if exists) -> candidates -> profiles

        const { data, error } = await supabase
            .from('appeals')
            .select(`
                *,
                profiles:filer_id(full_name),
                candidates:candidate_id(
                    profiles(full_name)
                )
            `)
            .order('created_at', { ascending: false });

        if (error) {
            toast.error("فشل في تحميل الطعون");
            console.error(error);
        } else {
            console.log(data);
            setAppeals(data as unknown as AppealWithDetails[]);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchAppeals();
    }, []);

    const handleAction = async () => {
        if (!selectedAppeal || !actionType) return;

        const { error } = await supabase
            .from('appeals')
            .update({
                status: actionType,
                admin_reply: reply
            } as any)
            .eq('id', selectedAppeal);

        if (error) {
            toast.error("حدث خطأ أثناء تحديث الحالة");
            console.error(error);
        } else {
            toast.success(actionType === 'approved' ? "تم قبول الطعن" : "تم رفض الطعن");
            fetchAppeals();
            setSelectedAppeal(null);
            setActionType(null);
            setReply("");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-primary">إدارة الطعون</h1>
                    <p className="text-muted-foreground">مراجعة والبت في الطعون المقدمة.</p>
                </div>
            </div>

            <div className="bg-white rounded-md border shadow">
                <Table>
                    <TableCaption>قائمة الطعون المقدمة</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px] text-right">م</TableHead>
                            <TableHead className="text-right">مقدم الطعن</TableHead>
                            <TableHead className="text-right">المرشح المطعون ضده</TableHead>
                            <TableHead className="text-right">السبب</TableHead>
                            <TableHead className="text-right">الحالة</TableHead>
                            <TableHead className="text-right">الإجراءات</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-10">
                                    <div className="flex justify-center items-center gap-2">
                                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                        <span>جاري التحميل...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : appeals.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                                    لا يوجد طعون حالياً.
                                </TableCell>
                            </TableRow>
                        ) : (
                            appeals.map((appeal, index) => (
                                <TableRow key={appeal.id}>
                                    <TableCell className="font-medium">{index + 1}</TableCell>
                                    <TableCell>{appeal.profiles?.full_name || "غير معروف"}</TableCell>
                                    <TableCell>
                                        {appeal.candidates?.profiles?.full_name || <Badge variant="outline">طعن عام/إجرائي</Badge>}
                                    </TableCell>
                                    <TableCell className="max-w-[200px] truncate" title={appeal.reason}>
                                        {appeal.reason}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            appeal.status === 'approved' ? 'default' :
                                                appeal.status === 'rejected' ? 'destructive' : 'secondary'
                                        }>
                                            {appeal.status === 'approved' ? 'مقبول' :
                                                appeal.status === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button size="sm" variant="ghost" title="عرض التفاصيل">
                                                    <FileText className="h-4 w-4" />
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>تفاصيل الطعن</DialogTitle>
                                                    <DialogDescription>
                                                        تاريخ التقديم: {new Date(appeal.created_at || "").toLocaleDateString('ar-EG')}
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div className="p-3 bg-muted/50 rounded-md">
                                                        <h4 className="font-bold mb-2">نص الطعن:</h4>
                                                        <p className="text-sm">{appeal.reason}</p>
                                                    </div>

                                                    {appeal.status === 'pending' && (
                                                        <div className="space-y-2">
                                                            <h4 className="font-bold">الرد / حيثيات القرار:</h4>
                                                            <Textarea
                                                                value={reply}
                                                                onChange={(e) => setReply(e.target.value)}
                                                                placeholder="اكتب سبب القبول أو الرفض..."
                                                            />
                                                            <div className="flex gap-2 pt-2">
                                                                <Button
                                                                    className="bg-green-600 hover:bg-green-700 flex-1"
                                                                    onClick={() => {
                                                                        setSelectedAppeal(appeal.id);
                                                                        setActionType('approved');
                                                                        handleAction(); // In real app, might want to set state then confirm
                                                                    }}
                                                                >
                                                                    <Check className="mr-2 h-4 w-4" /> قبول الطعن
                                                                </Button>
                                                                <Button
                                                                    variant="destructive"
                                                                    className="flex-1"
                                                                    onClick={() => {
                                                                        setSelectedAppeal(appeal.id);
                                                                        setActionType('rejected');
                                                                        handleAction();
                                                                    }}
                                                                >
                                                                    <X className="mr-2 h-4 w-4" /> رفض الطعن
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {appeal.status !== 'pending' && (
                                                        <div className="p-3 bg-primary/5 rounded-md border border-primary/20">
                                                            <h4 className="font-bold mb-1">رد اللجنة:</h4>
                                                            <p className="text-sm">{appeal.admin_reply || "لا يوجد رد مسجل"}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
