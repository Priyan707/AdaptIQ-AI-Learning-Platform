import { useState } from "react";
import { useLocation } from "wouter";
import { useGetQuizQuestions, useAnalyzeQuiz } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const { data: questions, isLoading, error } = useGetQuizQuestions();
  const analyzeQuiz = useAnalyzeQuiz();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto w-full pt-10">
        <Skeleton className="h-4 w-full mb-8 bg-white/5" />
        <Card className="bg-card/50 border-white/5">
          <CardHeader>
            <Skeleton className="h-6 w-32 bg-white/5 mb-2" />
            <Skeleton className="h-20 w-full bg-white/5" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-14 w-full bg-white/5" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !questions || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <div className="text-destructive mb-4">Failed to load sequence.</div>
        <Button onClick={() => window.location.reload()} variant="outline">Retry</Button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = ((currentIndex) / questions.length) * 100;

  const handleSelect = (optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const handleNext = () => {
    if (isLast) {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({
          questionId,
          selectedAnswer
        })),
        studentName: localStorage.getItem("adaptiq_student_name") || undefined
      };

      analyzeQuiz.mutate({ data: payload }, {
        onSuccess: (report) => {
          localStorage.setItem("adaptiq_latest_report", JSON.stringify(report));
          setLocation("/report");
        }
      });
    } else {
      setCurrentIndex(c => c + 1);
    }
  };

  const hasAnsweredCurrent = answers[currentQuestion.id] !== undefined;

  return (
    <div className="max-w-3xl mx-auto w-full pt-10 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <div className="flex justify-between text-sm font-medium text-muted-foreground">
          <span>Sequence {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% Initialized</span>
        </div>
        <Progress value={progress} className="h-2 bg-white/5" indicatorClassName="bg-primary shadow-[0_0_10px_rgba(0,191,255,0.5)]" />
      </div>

      <Card className="bg-card/40 border-white/10 backdrop-blur-md shadow-2xl">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded">
              {currentQuestion.subject}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-white/5 px-2 py-1 rounded">
              {currentQuestion.difficulty}
            </span>
          </div>
          <CardTitle className="text-2xl leading-relaxed text-white">
            {currentQuestion.question}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = answers[currentQuestion.id] === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                  isSelected 
                    ? "bg-primary/20 border-primary shadow-[0_0_15px_rgba(0,191,255,0.15)] text-white" 
                    : "bg-white/5 border-white/5 text-gray-300 hover:bg-white/10 hover:border-white/20"
                }`}
                data-testid={`option-${idx}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${
                    isSelected ? "border-primary text-primary" : "border-gray-600 text-gray-500"
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  {option}
                </div>
              </button>
            );
          })}
        </CardContent>
        <CardFooter className="pt-6 border-t border-white/5 flex justify-end">
          <Button 
            size="lg" 
            onClick={handleNext} 
            disabled={!hasAnsweredCurrent || analyzeQuiz.isPending}
            className="px-8"
            data-testid="button-next"
          >
            {analyzeQuiz.isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
            ) : isLast ? "Submit & Analyze" : "Next Parameter"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
