"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BarChart } from "lucide-react";

interface FloatingResultBarProps {
  totalScore: number;
  resultsElement: React.ReactNode;
  actionButtons: React.ReactNode;
}

export const FloatingResultBar = ({ totalScore, resultsElement, actionButtons }: FloatingResultBarProps) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t p-3 shadow-lg z-50 flex items-center justify-between">
      <div className="text-lg font-semibold">
        Tổng điểm: <span key={totalScore} className="text-primary font-bold animate-scale-up">{totalScore}</span>
      </div>
      <Sheet>
        <SheetTrigger asChild>
          <Button>
            <BarChart className="mr-2 h-4 w-4" /> Xem Phân tích
          </Button>
        </SheetTrigger>
        <SheetContent className="flex flex-col h-full p-0">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>Kết quả & Phân tích</SheetTitle>
          </SheetHeader>
          <div className="mt-4 px-6 flex-grow overflow-y-auto">
            {resultsElement}
          </div>
          <div className="p-6 mt-auto border-t flex flex-col gap-2">
            {actionButtons}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};