import { useState } from "react";
import { useLocation } from "wouter";
import { useGetQuizQuestions, useAnalyzeQuiz } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, BookOpen, Zap, Target, ChevronRight, ArrowLeft } from "lucide-react";

const SUBJECTS = [
  { name: "Calculus", icon: "∫", color: "from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400" },
  { name: "Algebra", icon: "∑", color: "from-purple-500/20 to-violet-500/20 border-purple-500/30 text-purple-400" },
  { name: "Probability", icon: "P", color: "from-pink-500/20 to-rose-500/20 border-pink-500/30 text-pink-400" },
  { name: "Python", icon: "🐍", color: "from-yellow-500/20 to-amber-500/20 border-yellow-500/30 text-yellow-400" },
  { name: "C", icon: "C", color: "from-orange-500/20 to-red-500/20 border-orange-500/30 text-orange-400" },
  { name: "Java", icon: "☕", color: "from-red-500/20 to-orange-600/20 border-red-500/30 text-red-400" },
  { name: "DSA", icon: "🌲", color: "from-emerald-500/20 to-green-500/20 border-emerald-500/30 text-emerald-400" },
  { name: "Machine Learning", icon: "🤖", color: "from-cyan-500/20 to-teal-500/20 border-cyan-500/30 text-cyan-400" },
  { name: "Deep Learning", icon: "🧠", color: "from-indigo-500/20 to-blue-600/20 border-indigo-500/30 text-indigo-400" },
  { name: "DBMS", icon: "🗄️", color: "from-teal-500/20 to-green-600/20 border-teal-500/30 text-teal-400" },
  { name: "Operating Systems", icon: "⚙️", color: "from-slate-500/20 to-gray-600/20 border-slate-500/30 text-slate-400" },
  { name: "Computer Networks", icon: "🌐", color: "from-sky-500/20 to-blue-500/20 border-sky-500/30 text-sky-400" },
];

const DIFFICULTIES = [
  { value: "easy", label: "Easy", desc: "Foundational concepts", icon: <BookOpen className="h-5 w-5" />, color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" },
  { value: "medium", label: "Medium", desc: "Applied problems", icon: <Target className="h-5 w-5" />, color: "border-amber-500/40 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20" },
  { value: "hard", label: "Hard", desc: "Advanced challenges", icon: <Zap className="h-5 w-5" />, color: "border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20" },
];

type Phase = "subject" | "difficulty" | "quiz";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const [phase, setPhase] = useState<Phase>("subject");
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);

  const { data: questions, isLoading, error } = useGetQuizQuestions(
    quizStarted
      ? {
          subject: selectedSubject ?? undefined,
          difficulty: (selectedDifficulty as "easy" | "medium" | "hard") ?? undefined,
        }
      : undefined
  );

  const analyzeQuiz = useAnalyzeQuiz();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const startQuiz = () => {
    setQuizStarted(true);
    setPhase("quiz");
  };

  // ── PHASE: Subject selection ─────────────────────────────────────────────
  if (phase === "subject") {
    return (
      <div className="max-w-4xl mx-auto w-full pt-4 space-y-8 animate-in fade-in duration-500">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">Choose Your Subject</h1>
          <p className="text-muted-foreground">Select the subject you want to be assessed on</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {SUBJECTS.map((s) => (
            <button
              key={s.name}
              onClick={() => { setSelectedSubject(s.name); setPhase("difficulty"); }}
              className={`group relative flex flex-col items-center gap-3 p-5 rounded-2xl border bg-gradient-to-br backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:shadow-lg ${s.color}`}
            >
              <span className="text-3xl">{s.icon}</span>
              <span className="text-sm font-semibold text-center leading-tight">{s.name}</span>
              <ChevronRight className="absolute top-3 right-3 h-3.5 w-3.5 opacity-0 group-hover:opacity-70 transition-opacity" />
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          B.Tech syllabus · {SUBJECTS.length} subjects available
        </p>
      </div>
    );
  }

  // ── PHASE: Difficulty selection ───────────────────────────────────────────
  if (phase === "difficulty") {
    return (
      <div className="max-w-xl mx-auto w-full pt-10 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPhase("subject")}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-gray-400"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Select Difficulty</h1>
            <p className="text-sm text-muted-foreground">Subject: <span className="text-primary font-medium">{selectedSubject}</span></p>
          </div>
        </div>
        <div className="space-y-3">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              onClick={() => setSelectedDifficulty(d.value)}
              className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all duration-200 ${
                selectedDifficulty === d.value
                  ? d.color + " scale-[1.02] shadow-lg"
                  : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              <div className={`p-2.5 rounded-xl ${selectedDifficulty === d.value ? "bg-white/20" : "bg-white/10"}`}>
                {d.icon}
              </div>
              <div className="text-left">
                <div className="font-semibold">{d.label}</div>
                <div className="text-xs opacity-70">{d.desc}</div>
              </div>
              {selectedDifficulty === d.value && <ChevronRight className="ml-auto h-5 w-5" />}
            </button>
          ))}
        </div>
        <Button
          size="lg"
          className="w-full shadow-[0_0_20px_rgba(0,191,255,0.2)]"
          disabled={!selectedDifficulty}
          onClick={startQuiz}
        >
          Start Quiz
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    );
  }

  // ── PHASE: Loading quiz ───────────────────────────────────────────────────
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
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full bg-white/5" />)}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !questions || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center gap-4">
        <div className="text-destructive">
          {error ? "Failed to load questions." : `No questions found for ${selectedSubject} (${selectedDifficulty}).`}
        </div>
        <Button onClick={() => { setPhase("subject"); setQuizStarted(false); setSelectedDifficulty(null); }} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Change Selection
        </Button>
      </div>
    );
  }

  // ── PHASE: Quiz questions ─────────────────────────────────────────────────
  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = (currentIndex / questions.length) * 100;

  const handleSelect = (optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleNext = () => {
    if (isLast) {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({ questionId, selectedAnswer })),
        studentName: localStorage.getItem("adaptiq_student_name") || undefined,
      };
      analyzeQuiz.mutate({ data: payload }, {
        onSuccess: (report) => {
          localStorage.setItem("adaptiq_latest_report", JSON.stringify(report));
          setLocation("/report");
        },
      });
    } else {
      setCurrentIndex((c) => c + 1);
    }
  };

  const hasAnsweredCurrent = answers[currentQuestion.id] !== undefined;

  return (
    <div className="max-w-3xl mx-auto w-full pt-10 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-2">
        <div className="flex justify-between text-sm font-medium text-muted-foreground">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2 bg-white/5" />
      </div>

      <Card className="bg-card/40 border-white/10 backdrop-blur-md shadow-2xl">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded">
              {currentQuestion.subject}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-white/5 px-2 py-1 rounded">
              {currentQuestion.topic}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-white/5 px-2 py-1 rounded ml-auto">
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
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs flex-shrink-0 ${
                    isSelected ? "border-primary text-primary bg-primary/20" : "border-gray-600 text-gray-500"
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  {option}
                </div>
              </button>
            );
          })}
        </CardContent>
        <CardFooter className="pt-6 border-t border-white/5 flex justify-between items-center">
          <button
            onClick={() => { setPhase("subject"); setQuizStarted(false); setSelectedDifficulty(null); setCurrentIndex(0); setAnswers({}); }}
            className="text-xs text-muted-foreground hover:text-white transition-colors"
          >
            ← Change subject
          </button>
          <Button
            size="lg"
            onClick={handleNext}
            disabled={!hasAnsweredCurrent || analyzeQuiz.isPending}
            className="px-8"
            data-testid="button-next"
          >
            {analyzeQuiz.isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analysing...</>
            ) : isLast ? "Submit & Analyse" : "Next Question"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
