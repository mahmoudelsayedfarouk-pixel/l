import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trophy } from "lucide-react";

export default function ResultsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-primary">نتائج الانتخابات</h1>
                <p className="text-muted-foreground">النتائج الأولية للفرز (يتم التحديث تلقائياً).</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <ResultCard committee="لجنة الأسر" winner1="أحمد محمد" winner2="سارة محمود" />
                <ResultCard committee="النشاط الرياضي" winner1="محمود سيد" winner2="علي مصطفى" />
                <ResultCard committee="النشاط الثقافي" status="إعادة (جولة ثانية)" />
            </div>
        </div>
    );
}

function ResultCard({ committee, winner1, winner2, status }: { committee: string, winner1?: string, winner2?: string, status?: string }) {
    return (
        <Card className="border-t-4 border-t-primary">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xl">{committee}</CardTitle>
                <Trophy className="h-5 w-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
                {status ? (
                    <div className="bg-orange-100 text-orange-800 p-2 rounded text-center font-bold">
                        {status}
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">المركز</TableHead>
                                <TableHead className="text-right">الاسم</TableHead>
                                <TableHead className="text-right">عدد الأصوات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow className="bg-yellow-50/50">
                                <TableCell className="font-bold text-primary">1</TableCell>
                                <TableCell className="font-bold">{winner1}</TableCell>
                                <TableCell>1,245</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-bold text-primary">2</TableCell>
                                <TableCell className="font-bold">{winner2}</TableCell>
                                <TableCell>982</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}
