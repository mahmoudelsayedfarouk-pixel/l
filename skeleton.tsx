"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Loader2, Crown, Users } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Database } from "@/lib/supabase/database.types";
import { useRouter } from "next/navigation";

// All Committees including President positions
const ALL_COMMITTEES = [
    { id: "families", label: "الأسر", type: "committee" },
    { id: "sports", label: "الرياضي", type: "committee" },
    { id: "cultural", label: "الثقافي", type: "committee" },
    { id: "artistic", label: "الفني", type: "committee" },
    { id: "scouts", label: "الجوالة", type: "committee" },
    { id: "social", label: "الاجتماعي", type: "committee" },
    { id: "scientific", label: "العلمي", type: "committee" },
    { id: "president", label: "رئيس الاتحاد", type: "president" },
    { id: "vice_president", label: "نائب الرئيس", type: "president" },
] as const;

type CandidateWithProfile = Database['public']['Tables']['candidates']['Row'] & {
    profiles: {
        full_name: string;
    } | null;
};

type ElectionStage = string;

export default function VotePage() {
    const [candidates, setCandidates] = useState<CandidateWithProfile[]>([]);
    const [selectedCandidates, setSelectedCandidates] = useState<Record<string, string[]>>({}); // committeeId -> candidateIds[]
    const [activeTab, setActiveTab] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [round, setRound] = useState<number>(1);
    const [electionStage, setElectionStage] = useState<ElectionStage>("voting_round_1");

    const supabase = createClient() as any;
    const router = useRouter();

    // Determine which committees to show based on election stage
    const getVisibleCommittees = () => {
        // President elections stage - show only president/vice_president
        if (electionStage === 'president_elections_faculty') {
            return ALL_COMMITTEES.filter(c => c.type === 'president');
        }
        // Committee elections stage - show only regular committees
        if (electionStage === 'committee_elections_faculty' ||
            electionStage === 'voting_round_1' ||
            electionStage === 'voting_runoff') {
            return ALL_COMMITTEES.filter(c => c.type === 'committee');
        }
        // Default: show all
        return ALL_COMMITTEES;
    };

    const visibleCommittees = getVisibleCommittees();

    const fetchElectionData = async () => {
        setLoading(true);
        // 1. Fetch Settings first to determine stage
        const { data: settingsData, error: settingsError } = await supabase
            .from('election_settings')
            .select('current_stage')
            .single();

        if (settingsData) {
            setElectionStage(settingsData.current_stage);
            if (settingsData.current_stage === 'voting_runoff') {
                setRound(2);
            } else {
                setRound(1);
            }
        }

        // 2. Fetch Candidates
        const { data: candidatesData, error: candidatesError } = await supabase
            .from('candidates')
            .select('*, profiles(full_name)')
            .eq('status', 'approved');

        if (candidatesError) {
            toast.error("فشل في تحميل المرشحين");
            console.error(candidatesError);
        } else {
            setCandidates(candidatesData as unknown as CandidateWithProfile[]);
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchElectionData();
    }, []);

    // Set default tab when committees are loaded
    useEffect(() => {
        if (visibleCommittees.length > 0 && !activeTab) {
            setActiveTab(visibleCommittees[0].id);
        }
    }, [visibleCommittees, activeTab]);

    const toggleCandidate = (committeeId: string, candidateId: string) => {
        // For president positions, only allow 1 selection
        const isPresidentPosition = committeeId === 'president' || committeeId === 'vice_president';
        const maxSelections = isPresidentPosition ? 1 : 2;

        setSelectedCandidates(prev => {
            const currentSelection = prev[committeeId] || [];
            const isSelected = currentSelection.includes(candidateId);

            if (isSelected) {
                return { ...prev, [committeeId]: currentSelection.filter(id => id !== candidateId) };
            } else {
                if (currentSelection.length >= maxSelections) {
                    toast.error(isPresidentPosition
                        ? "يمكنك اختيار مرشح واحد فقط لهذا المنصب"
                        : "لا يمكنك اختيار أكثر من مرشحين (2) في هذه اللجنة");
                    return prev;
                }
                return { ...prev, [committeeId]: [...currentSelection, candidateId] };
            }
        });
    };

    const submitVote = async () => {
        setSubmitting(true);

        // Flatten selections to an array of votes
        const votesToInsert = [];
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            toast.error("يجب عليك تسجيل الدخول أولاً");
            router.push('/login');
            return;
        }

        for (const [committeeId, candidateIds] of Object.entries(selectedCandidates)) {
            for (const candidateId of candidateIds) {
                votesToInsert.push({
                    voter_id: user.id,
                    candidate_id: candidateId,
                    committee: committeeId as Database['public']['Tables']['votes']['Row']['committee'],
                    round: round
                });
            }
        }

        if (votesToInsert.length === 0) {
            toast.warning("لم تقم باختيار أي مرشحين للتصويت لهم!");
            setSubmitting(false);
            return;
        }

        const { error } = await supabase
            .from('votes')
            .insert(votesToInsert as any);

        if (error) {
            console.error(error);
            if (error.message.includes("check_vote_limit")) {
                toast.error("لقد تجاوزت الحد المسموح به من الأصوات في إحدى اللجان (أو صوت سابقاً)");
            } else {
                toast.error("حدث خطأ أثناء إرسال التصويت. تأكد من أنك لم تصوت من قبل في هذه الجولة.");
            }
        } else {
            toast.success("تم إرسال صوتك بنجاح!");
            setSelectedCandidates({});
            // Optionally redirect to a "Thanks for voting" page
        }
        setSubmitting(false);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-primary">
                        {electionStage === 'president_elections_faculty'
                            ? 'انتخابات رئيس الاتحاد ونائبه'
                            : `بطاقة إبداء الرأي (الجولة ${round})`}
                    </h1>
                    <p className="text-muted-foreground">
                        {electionStage === 'president_elections_faculty'
                            ? 'اختر مرشحاً واحداً لكل منصب'
                            : 'اختر مرشحين اثنين كحد أقصى في كل لجنة'}
                    </p>
                </div>
                <Button size="lg" className="w-full md:w-auto font-bold text-lg" onClick={submitVote} disabled={submitting}>
                    {submitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle2 className="mr-2 h-5 w-5" />}
                    تأكيد وإرسال التصويت
                </Button>
            </div>

            {visibleCommittees.length === 0 ? (
                <div className="text-center py-20 bg-muted/30 rounded-lg">
                    <Crown className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-xl text-muted-foreground">التصويت غير متاح حالياً</p>
                    <p className="text-sm text-muted-foreground mt-2">انتظر حتى تبدأ فترة التصويت</p>
                </div>
            ) : (
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="flex flex-wrap h-auto p-2 gap-2 bg-muted/50">
                        {visibleCommittees.map(committee => (
                            <TabsTrigger
                                key={committee.id}
                                value={committee.id}
                                className={`px-6 py-2 text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground ${committee.type === 'president' ? 'border-2 border-yellow-400' : ''}`}
                            >
                                {committee.type === 'president' && <Crown className="h-4 w-4 ml-2" />}
                                {committee.label}
                                {selectedCandidates[committee.id]?.length > 0 && (
                                    <Badge variant="secondary" className="mr-2 text-xs bg-white/20 hover:bg-white/30 text-current">
                                        {selectedCandidates[committee.id]?.length}
                                    </Badge>
                                )}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {visibleCommittees.map(committee => {
                        const isPresidentPosition = committee.type === 'president';
                        const maxSelections = isPresidentPosition ? 1 : 2;
                        return (
                            <TabsContent key={committee.id} value={committee.id} className="mt-6">
                                <div className={`flex items-center gap-2 mb-4 p-3 rounded-md border ${isPresidentPosition ? 'bg-yellow-50 text-yellow-800 border-yellow-200' : 'bg-blue-50 text-blue-800 border-blue-200'}`}>
                                    {isPresidentPosition ? <Crown className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                                    <span>
                                        لقد اخترت <strong>{selectedCandidates[committee.id]?.length || 0}</strong> من {maxSelections}
                                        {isPresidentPosition ? ' مرشح لمنصب ' : ' مرشحين في لجنة '}
                                        {committee.label}.
                                    </span>
                                </div>

                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {candidates.filter(c => c.committee === committee.id).map(candidate => {
                                        const isSelected = (selectedCandidates[committee.id] || []).includes(candidate.id);
                                        return (
                                            <Card
                                                key={candidate.id}
                                                className={`cursor-pointer transition-all border-2 ${isSelected ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'hover:border-primary/50'} ${isPresidentPosition ? 'border-yellow-200' : ''}`}
                                                onClick={() => toggleCandidate(committee.id, candidate.id)}
                                            >
                                                <CardHeader className="flex flex-row items-center gap-4 pb-2">
                                                    <Checkbox checked={isSelected} className="h-6 w-6" />
                                                    <div>
                                                        <CardTitle className="text-lg">{candidate.profiles?.full_name}</CardTitle>
                                                        <CardFooter className="p-0 text-sm text-muted-foreground">
                                                            {isPresidentPosition ? 'مرشح للرئاسة' : 'الطالب'}
                                                        </CardFooter>
                                                    </div>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-sm bg-muted/50 p-3 rounded-md italic">"{candidate.manifesto || "لا يوجد برنامج انتخابي"}"</p>
                                                </CardContent>
                                            </Card>
                                        )
                                    })}

                                    {candidates.filter(c => c.committee === committee.id).length === 0 && (
                                        <div className="col-span-full text-center py-10 text-muted-foreground">
                                            {isPresidentPosition
                                                ? 'لا يوجد مرشحين لهذا المنصب حالياً'
                                                : 'لا يوجد مرشحين في هذه اللجنة (فوز بالتزكية) أو لم يتم إدراجهم بعد.'}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                        );
                    })}
                </Tabs>
            )}
        </div>
    );
}
