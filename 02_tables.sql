"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trophy, Crown, Users, Award, Medal } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "@/components/shared/Navbar";

const COMMITTEE_LABELS: Record<string, { label: string; icon: string }> = {
    president: { label: "رئيس اتحاد الطلاب", icon: "👑" },
    vice_president: { label: "نائب رئيس الاتحاد", icon: "🎖️" },
    families: { label: "لجنة الأسر", icon: "👨‍👩‍👧‍👦" },
    sports: { label: "النشاط الرياضي", icon: "⚽" },
    cultural: { label: "النشاط الثقافي", icon: "📚" },
    artistic: { label: "النشاط الفني", icon: "🎨" },
    scouts: { label: "الجوالة والخدمة العامة", icon: "🏕️" },
    social: { label: "النشاط الاجتماعي والرحلات", icon: "🎉" },
    scientific: { label: "النشاط العلمي والتكنولوجي", icon: "🔬" }
};

interface CandidateResult {
    id: string;
    name: string;
    committee: string;
    votes: number;
    photoUrl?: string;
}

interface CommitteeResults {
    committee: string;
    candidates: CandidateResult[];
    winner?: CandidateResult;
    runnerUp?: CandidateResult;
}

export default function ResultsPage() {
    const [loading, setLoading] = useState(true);
    const [results, setResults] = useState<CommitteeResults[]>([]);
    const [electionStage, setElectionStage] = useState<string>("");
    const [showResults, setShowResults] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        setLoading(true);
        try {
            // Check election stage first
            const { data: settings } = await supabase
                .from('election_settings')
                .select('current_stage')
                .single() as { data: { current_stage: string } | null };

            if (settings) {
                setElectionStage(settings.current_stage);
                // Only show results if election is closed or in specific stages
                const allowedStages = ['closed', 'final_lists'];
                setShowResults(allowedStages.includes(settings.current_stage));
            }

            // Fetch all votes with candidate info
            const { data: votesData } = await supabase
                .from('votes')
                .select(`
                    candidate_id,
                    committee,
                    candidates!inner(
                        id,
                        photo_url,
                        profiles!inner(full_name)
                    )
                `);

            // Fetch all approved candidates (even those with 0 votes)
            const { data: candidatesData } = await supabase
                .from('candidates')
                .select(`
                    id,
                    committee,
                    photo_url,
                    profiles!inner(full_name)
                `)
                .eq('status', 'approved');

            // Build vote counts
            const voteCounts: Record<string, { name: string; votes: number; committee: string; photoUrl?: string }> = {};

            // Initialize all candidates with 0 votes
            candidatesData?.forEach((candidate: any) => {
                voteCounts[candidate.id] = {
                    name: candidate.profiles?.full_name || 'غير معروف',
                    votes: 0,
                    committee: candidate.committee,
                    photoUrl: candidate.photo_url
                };
            });

            // Count votes
            votesData?.forEach((vote: any) => {
                const candidateId = vote.candidate_id;
                if (voteCounts[candidateId]) {
                    voteCounts[candidateId].votes++;
                }
            });

            // Group by committee
            const committeeMap: Record<string, CandidateResult[]> = {};

            Object.entries(voteCounts).forEach(([id, data]) => {
                if (!committeeMap[data.committee]) {
                    committeeMap[data.committee] = [];
                }
                committeeMap[data.committee].push({
                    id,
                    name: data.name,
                    committee: data.committee,
                    votes: data.votes,
                    photoUrl: data.photoUrl
                });
            });

            // Sort and find winners for each committee
            const committeeOrder = ['president', 'vice_president', 'families', 'sports', 'cultural', 'artistic', 'scouts', 'social', 'scientific'];

            const resultsList: CommitteeResults[] = committeeOrder
                .filter(comm => committeeMap[comm])
                .map(comm => {
                    const sorted = committeeMap[comm].sort((a, b) => b.votes - a.votes);
                    return {
                        committee: comm,
                        candidates: sorted,
                        winner: sorted[0],
                        runnerUp: sorted[1]
                    };
                });

            setResults(resultsList);
        } catch (error) {
            console.error("Error fetching results:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50">
                <Navbar />
                <div className="flex justify-center items-center py-32">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Navbar />
            <main className="container mx-auto py-10 px-4">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center gap-3 mb-4">
                        <Trophy className="h-12 w-12 text-yellow-500" />
                        <h1 className="text-4xl font-bold text-primary">نتائج الانتخابات</h1>
                        <Trophy className="h-12 w-12 text-yellow-500" />
                    </div>
                    <p className="text-muted-foreground text-lg">
                        {showResults
                            ? "النتائج الرسمية لانتخابات اتحاد الطلاب"
                            : "سيتم إعلان النتائج بعد انتهاء فترة التصويت"}
                    </p>
                    {electionStage && (
                        <Badge variant="outline" className="mt-4 text-sm">
                            المرحلة الحالية: {electionStage}
                        </Badge>
                    )}
                </div>

                {!showResults ? (
                    <Card className="max-w-lg mx-auto">
                        <CardContent className="text-center py-16">
                            <Loader2 className="h-16 w-16 text-muted-foreground mx-auto mb-6 animate-pulse" />
                            <h2 className="text-2xl font-bold text-muted-foreground mb-2">
                                النتائج غير متاحة حالياً
                            </h2>
                            <p className="text-muted-foreground">
                                يرجى الانتظار حتى يتم الإعلان عن النتائج الرسمية
                            </p>
                        </CardContent>
                    </Card>
                ) : results.length === 0 ? (
                    <Card className="max-w-lg mx-auto">
                        <CardContent className="text-center py-16">
                            <Users className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                            <h2 className="text-2xl font-bold text-muted-foreground mb-2">
                                لا توجد نتائج بعد
                            </h2>
                            <p className="text-muted-foreground">
                                لم يتم تسجيل أي أصوات حتى الآن
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-8">
                        {/* President Section */}
                        {results.filter(r => r.committee === 'president' || r.committee === 'vice_president').length > 0 && (
                            <div className="mb-12">
                                <div className="flex items-center justify-center gap-2 mb-6">
                                    <Crown className="h-8 w-8 text-yellow-500" />
                                    <h2 className="text-2xl font-bold text-center">القيادة التنفيذية</h2>
                                </div>
                                <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                                    {results.filter(r => r.committee === 'president' || r.committee === 'vice_president')
                                        .map(result => (
                                            <WinnerCard key={result.committee} result={result} isPresident />
                                        ))}
                                </div>
                            </div>
                        )}

                        {/* Committees Section */}
                        <div>
                            <div className="flex items-center justify-center gap-2 mb-6">
                                <Users className="h-8 w-8 text-primary" />
                                <h2 className="text-2xl font-bold text-center">رؤساء اللجان</h2>
                            </div>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {results.filter(r => r.committee !== 'president' && r.committee !== 'vice_president')
                                    .map(result => (
                                        <WinnerCard key={result.committee} result={result} />
                                    ))}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

function WinnerCard({ result, isPresident = false }: { result: CommitteeResults; isPresident?: boolean }) {
    const committeeInfo = COMMITTEE_LABELS[result.committee] || { label: result.committee, icon: "📋" };

    return (
        <Card className={`overflow-hidden transition-all hover:shadow-xl ${isPresident ? 'border-2 border-yellow-400 bg-gradient-to-br from-yellow-50 to-white' : ''}`}>
            <CardHeader className={`pb-2 ${isPresident ? 'bg-yellow-100/50' : 'bg-primary/5'}`}>
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <span className="text-2xl">{committeeInfo.icon}</span>
                        {committeeInfo.label}
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
                {result.winner ? (
                    <div className="space-y-4">
                        {/* Winner */}
                        <div className={`p-4 rounded-lg ${isPresident ? 'bg-yellow-50 border-2 border-yellow-300' : 'bg-green-50 border border-green-200'}`}>
                            <div className="flex items-center gap-3">
                                <div className={`flex items-center justify-center w-12 h-12 rounded-full ${isPresident ? 'bg-yellow-400 text-yellow-900' : 'bg-green-500 text-white'}`}>
                                    {isPresident ? <Crown className="h-6 w-6" /> : <Trophy className="h-6 w-6" />}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-lg">{result.winner.name}</p>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="default" className={isPresident ? 'bg-yellow-500' : 'bg-green-600'}>
                                            🏆 الفائز
                                        </Badge>
                                        <span className="text-sm text-muted-foreground">
                                            {result.winner.votes} صوت
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Runner Up */}
                        {result.runnerUp && result.runnerUp.votes > 0 && (
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-300 text-slate-700">
                                        <Medal className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium">{result.runnerUp.name}</p>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary" className="text-xs">
                                                المركز الثاني
                                            </Badge>
                                            <span className="text-xs text-muted-foreground">
                                                {result.runnerUp.votes} صوت
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Other candidates */}
                        {result.candidates.length > 2 && (
                            <details className="text-sm">
                                <summary className="cursor-pointer text-muted-foreground hover:text-primary">
                                    عرض جميع المرشحين ({result.candidates.length})
                                </summary>
                                <div className="mt-2 space-y-1">
                                    {result.candidates.slice(2).map((c, idx) => (
                                        <div key={c.id} className="flex justify-between text-muted-foreground">
                                            <span>{idx + 3}. {c.name}</span>
                                            <span>{c.votes} صوت</span>
                                        </div>
                                    ))}
                                </div>
                            </details>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-6 text-muted-foreground">
                        <Award className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>لا يوجد مرشحين</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
