"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Database } from "@/lib/supabase/database.types";
import { Navbar } from "@/components/shared/Navbar";

type CandidateWithProfile = Database['public']['Tables']['candidates']['Row'] & {
    profiles: {
        full_name: string;
    } | null;
};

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

export default function PublicCandidatesPage() {
    const [candidates, setCandidates] = useState<CandidateWithProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchCandidates = async () => {
            const { data, error } = await supabase
                .from('candidates')
                .select('*, profiles(full_name)')
                .eq('status', 'approved')
                .order('committee');

            if (error) {
                console.error(error);
            } else {
                setCandidates(data as any);
            }
            setLoading(false);
        };
        fetchCandidates();
    }, [supabase]);

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main className="container mx-auto py-10 px-4">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-primary mb-4">ملف المرشحين</h1>
                    <p className="text-muted-foreground text-lg italic">"تعرف على مرشحيك، صوتك أمانة ومستقبلك بيدك"</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    </div>
                ) : candidates.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                        <p className="text-xl text-muted-foreground">لا يتم عرض مرشحين حالياً.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {candidates.map((candidate) => (
                            <Card key={candidate.id} className="overflow-hidden hover:shadow-xl transition-shadow border-t-4 border-t-primary">
                                <div className="h-48 bg-slate-100 relative flex items-center justify-center overflow-hidden">
                                    {candidate.photo_url ? (
                                        <img
                                            src={candidate.photo_url}
                                            alt={candidate.profiles?.full_name || ""}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User className="h-20 w-20 text-slate-300" />
                                    )}
                                    <Badge className="absolute top-4 right-4 text-lg py-1 px-3">
                                        {COMMITTEE_LABELS[candidate.committee] || candidate.committee}
                                    </Badge>
                                </div>
                                <CardHeader>
                                    <CardTitle className="text-2xl text-center">
                                        {candidate.profiles?.full_name}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="bg-slate-50 p-4 rounded-lg">
                                        <h3 className="font-bold text-primary mb-2 border-b pb-1">البرنامج الانتخابي والنبذة:</h3>
                                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                            {candidate.manifesto || "لا يوجد نبذة تعريفية."}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
