import { StudentSidebar } from "@/components/student/Sidebar";

export default function StudentLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-muted/20">
            <StudentSidebar />
            <main className="p-4 md:mr-64 md:p-8 pt-20 md:pt-8 transition-all">
                {children}
            </main>
        </div>
    );
}

