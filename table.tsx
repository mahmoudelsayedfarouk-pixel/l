import { Navbar } from "@/components/shared/Navbar";
import { ElectionStepper } from "@/components/shared/ElectionStepper";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, ShieldCheck, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage() {
    const supabase = await createClient();
    const { data: settings } = await supabase
        .from('election_settings')
        .select('current_stage')
        .single() as any;

    const currentStage = settings?.current_stage || 'setup';

    const getCTA = () => {
        if (currentStage === 'nomination') return { text: 'قدم طلب الترشح الآن', href: '/student/nominate' };
        if (currentStage === 'voting_round_1' || currentStage === 'voting_runoff') return { text: 'ابدأ التصويت الآن', href: '/student/vote' };
        if (currentStage === 'appeals_submission') return { text: 'تقديم طعن', href: '/student/appeals' };
        return { text: 'تسجيل الدخول', href: '/login' };
    };

    const cta = getCTA();

    return (
        <main className="min-h-screen bg-background flex flex-col">
            <Navbar />

            {/* Hero Section */}
            <section className="flex-1 flex flex-col items-center justify-center text-center py-20 px-4 bg-gradient-to-b from-primary/5 to-background">
                <h1 className="text-3xl md:text-6xl font-bold text-primary mb-6 tracking-tight leading-tight">
                    صوتك أمانة .. مستقبلك اختيارك
                </h1>
                <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mb-10 leading-relaxed px-2">
                    المنصة الرسمية لانتخابات اتحاد طلاب الكلية. شارك في صنع القرار واختر من يمثلك بشفافية ونزاهة.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 mb-20 w-full sm:w-auto px-4 sm:px-0">
                    <Link href={cta.href} className="w-full sm:w-auto">
                        <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all w-full sm:w-auto">
                            {cta.text}
                            <ArrowLeft className="mr-2 h-5 w-5" />
                        </Button>
                    </Link>
                    <Link href="/rules" className="w-full sm:w-auto">
                        <Button variant="ghost" size="lg" className="text-lg px-8 py-6 rounded-full w-full sm:w-auto">
                            كيف يعمل النظام؟
                        </Button>
                    </Link>
                </div>

                {/* Live Status */}
                <div className="w-full max-w-5xl bg-card border rounded-2xl shadow-sm p-4 md:p-8 mb-10 mx-4">
                    <div className="flex flex-col md:flex-row items-center justify-between mb-8 border-b pb-4 gap-4">
                        <h2 className="text-xl md:text-2xl font-bold text-secondary-foreground">حالة الانتخابات الحالية</h2>
                        <span className="bg-green-100 text-green-700 font-bold px-4 py-1 rounded-full text-sm animate-pulse">
                            مباشر
                        </span>
                    </div>
                    <ElectionStepper currentStage={currentStage} />
                </div>
            </section>

            {/* Features Grid */}
            <section id="how-it-works" className="py-20 px-4 bg-muted/30">
                <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<ShieldCheck className="h-10 w-10 text-secondary" />}
                        title="نزاهة وشفافية"
                        description="نظام تصويت مشفر بالكامل يضمن سرية صوتك ودقة النتائج النهائية."
                    />
                    <FeatureCard
                        icon={<Users className="h-10 w-10 text-secondary" />}
                        title="تمثيل حقيقي"
                        description="اختر المرشحين من نفس دفعتك وكليتك لضمان تمثيل يعبر عن صوتك."
                    />
                    <FeatureCard
                        icon={<BookOpen className="h-10 w-10 text-secondary" />}
                        title="سهولة الاستخدام"
                        description="واجهة بسيطة تتيح لك الترشح، الطعن، والتصويت في خطوات معدودة."
                    />
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 text-center text-muted-foreground border-t">
                <p>© 2026 كلية التربية النوعية - جامعة المنصورة</p>
            </footer>
        </main>
    );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="bg-card p-8 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="mb-4 bg-primary/10 w-fit p-3 rounded-lg">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{title}</h3>
            <p className="text-muted-foreground leading-relaxed">
                {description}
            </p>
        </div>
    );
}
