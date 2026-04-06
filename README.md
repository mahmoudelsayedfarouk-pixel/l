"use client";

import { Check, CircleDot, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

type Stage = {
    id: string;
    label: string;
    isCompleted: boolean;
    isCurrent: boolean;
};

export function ElectionStepper({ currentStage = "campaign" }: { currentStage?: string }) {
    // Logic to determine status based on currentStage string would go here.
    // For UI demo, we mapped it statically above purely for the visual construct logic below.

    // Let's make it dynamic based on the index of the "currentStage" in a predefined list
    const stageOrder = ["setup", "nomination", "appeals", "campaign", "voting_round_1", "runoff_round_2", "closed"];
    const uiStages = [
        { id: "nomination", label: "فتح باب الترشح" },
        { id: "appeals", label: "فترة الطعون" },
        { id: "campaign", label: "الدعاية الانتخابية" },
        { id: "voting_round_1", label: "الجولة الأولى" },
        { id: "closed", label: "إعلان النتائج" },
    ];

    const currentIndex = stageOrder.indexOf(currentStage);

    // Helper to check status
    const getStatus = (stageId: string) => {
        const stageIndex = stageOrder.indexOf(stageId);
        if (stageIndex < currentIndex) return "completed";
        if (stageIndex === currentIndex) return "current";
        return "upcoming";
    };

    return (
        <div className="w-full py-8 overflow-x-auto">
            {/* 
              Mobile: Min-width ensures it doesn't squish. Users scroll horizontally.
              Desktop: Fits in container.
            */}
            <div className="min-w-[600px] px-4">
                <div className="relative flex justify-between items-center w-full max-w-4xl mx-auto">
                    {/* Connection Line */}
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -z-10 transform -translate-y-1/2 rounded-full" />

                    {uiStages.map((stage, index) => {
                        const status = getStatus(stage.id);

                        return (
                            <div key={stage.id} className="flex flex-col items-center gap-2 bg-background px-2">
                                <div
                                    className={cn(
                                        "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300",
                                        status === "completed" && "bg-primary border-primary text-primary-foreground",
                                        status === "current" && "bg-background border-secondary text-secondary animate-pulse scale-110",
                                        status === "upcoming" && "bg-background border-muted text-muted-foreground"
                                    )}
                                >
                                    {status === "completed" && <Check className="w-4 h-4 md:w-5 md:h-5" />}
                                    {status === "current" && <CircleDot className="w-4 h-4 md:w-5 md:h-5" />}
                                    {status === "upcoming" && <Circle className="w-4 h-4 md:w-5 md:h-5" />}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Text Labels Row */}
                <div className="flex justify-between w-full max-w-4xl mx-auto mt-4">
                    {uiStages.map((stage) => {
                        const status = getStatus(stage.id);
                        return (
                            <div key={stage.id} className={cn(
                                "text-center w-24 text-xs md:text-sm font-medium transition-colors",
                                status === "current" ? "text-primary font-bold" : "text-muted-foreground"
                            )}>
                                {stage.label}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    );
}

