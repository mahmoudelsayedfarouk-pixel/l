import { Navbar } from "@/components/shared/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, CheckCircle2, AlertCircle, Info } from "lucide-react";

export default function RulesPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main className="container mx-auto py-12 px-4 max-w-4xl">
                <div className="text-center mb-16">
                    <BookOpen className="h-16 w-16 text-primary mx-auto mb-4" />
                    <h1 className="text-4xl font-bold text-primary mb-4">لائحة الاتحادات الطلابية والقوانين المنظمة</h1>
                    <p className="text-muted-foreground text-lg">تعرف على حقوقك وواجباتك والمراحل القانونية للعملية الانتخابية</p>
                </div>

                <div className="space-y-8">
                    {/* General Rules */}
                    <Card className="border-r-4 border-r-primary">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Info className="h-6 w-6 text-primary" />
                                شروط الترشح
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-slate-700 leading-relaxed">
                            <ul className="list-disc pr-6 space-y-2">
                                <li>أن يكون الطالب متمتعاً بجنسية جمهورية مصر العربية.</li>
                                <li>أن يكون حسن السير والسلوك ومخلصاً في ولائه للوطن.</li>
                                <li>أن يكون طالباً نظامياً مستجداً بفرقته الدراسية (غير باق للإعادة).</li>
                                <li>أن يكون له نشاط موثق ومتميز في مجال اللجنة التي يرشح نفسه فيها.</li>
                                <li>ألا يكون قد سبق عليه الحكم بعقوبة مقيدة للحرية أو في إحدى الجرائم المخلة بالشرف.</li>
                            </ul>
                        </CardContent>
                    </Card>

                    {/* Election Stages */}
                    <Card className="border-r-4 border-r-secondary">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-secondary-foreground">
                                <CheckCircle2 className="h-6 w-6 text-secondary" />
                                مراحل العملية الانتخابية
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4">
                                <div className="flex gap-4 p-3 bg-white border rounded-lg">
                                    <div className="font-bold text-secondary">01</div>
                                    <div>
                                        <h4 className="font-bold">فتح باب الترشح</h4>
                                        <p className="text-sm text-muted-foreground">فترة تقديم طلبات الترشيح وسحب الاستمارات.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 p-3 bg-white border rounded-lg">
                                    <div className="font-bold text-secondary">02</div>
                                    <div>
                                        <h4 className="font-bold">الكشوف المبدئية والطعون</h4>
                                        <p className="text-sm text-muted-foreground">إعلان أسماء المتقدمين وفتح باب الاعتراضات القانونية.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 p-3 bg-white border rounded-lg">
                                    <div className="font-bold text-secondary">03</div>
                                    <div>
                                        <h4 className="font-bold">الدعاية الصامتة والتصويت</h4>
                                        <p className="text-sm text-muted-foreground">فترة عرض البرامج الانتخابية ثم يوم الاقتراع السري.</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Prohibited Actions */}
                    <Card className="border-r-4 border-r-destructive">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-destructive">
                                <AlertCircle className="h-6 w-6" />
                                المحظورات أثناء الدعاية
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-slate-700">
                            <p>يُحظر تماماً القيام بأي من الأفعال التالية، وقد يؤدي ذلك لاستبعاد المرشح:</p>
                            <ul className="list-disc pr-6 space-y-2">
                                <li>استخدام الشعارات الدينية أو الطائفية أو الحزبية في الدعاية.</li>
                                <li>تبادل الهدايا أو الوعود بمكاسب مادية مقابل التصويت.</li>
                                <li>التشهير بالمرشحين الآخرين أو الإساءة لشخصهم.</li>
                                <li>الكتابة على جدران الكلية أو تخريب الممتلكات العامة.</li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-12 text-center text-sm text-muted-foreground">
                    <p>هذه اللائحة مستمدة من القرار الوزاري المنظم للائحة الطلابية بالجامعات المصرية.</p>
                </div>
            </main>
        </div>
    );
}
