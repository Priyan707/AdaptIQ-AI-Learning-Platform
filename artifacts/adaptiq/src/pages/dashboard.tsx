import { useEffect, useRef, useState } from "react";
import { useGetDashboardSummary, useGetReportHistory } from "@workspace/api-client-react";
import { BrainCircuit, Target, Activity, Trophy, ArrowRight, Zap, BookOpen, Sparkles, TrendingUp, AlertTriangle, CheckCircle2, MessageSquare, ChevronRight, Star, Flame } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

// ── Animated counter ────────────────────────────────────────────────────────
function AnimatedCounter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = Math.round(to * 10) / 10;
    if (end === 0) return;
    const duration = 1200;
    const step = 16;
    const inc = end / (duration / step);
    const timer = setInterval(() => {
      start += inc;
      if (start >= end) { setVal(end); clearInterval(timer); }
      else setVal(Math.round(start * 10) / 10);
    }, step);
    return () => clearInterval(timer);
  }, [to]);
  return <span>{val % 1 === 0 ? val : val.toFixed(1)}{suffix}</span>;
}

// ── 3D tilt card ─────────────────────────────────────────────────────────────
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 300, damping: 30 });

  const handleMouse = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 800 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Floating orb ─────────────────────────────────────────────────────────────
function FloatingOrb({ color, size, top, left, delay = 0 }: { color: string; size: number; top: string; left: string; delay?: number }) {
  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size, height: size, top, left,
        background: color,
        filter: "blur(60px)",
        opacity: 0.18,
        animation: `floatOrb ${6 + delay}s ease-in-out infinite alternate`,
        animationDelay: `${delay}s`,
      }}
    />
  );
}

// ── Subject tiles for empty state ─────────────────────────────────────────────
const SUGGESTED_SUBJECTS = [
  { name: "Calculus", icon: "∫", desc: "Derivatives, Integrals, Limits", color: "#06b6d4" },
  { name: "Python", icon: "🐍", desc: "Syntax, OOP, Data Structures", color: "#eab308" },
  { name: "Machine Learning", icon: "🤖", desc: "Algorithms, Models, Evaluation", color: "#8b5cf6" },
  { name: "DSA", icon: "🌲", desc: "Arrays, Trees, Graphs, Sorting", color: "#10b981" },
  { name: "DBMS", icon: "🗄️", desc: "SQL, Normalisation, Transactions", color: "#3b82f6" },
  { name: "Deep Learning", icon: "🧠", desc: "Neural Nets, CNNs, Transformers", color: "#ec4899" },
];

const FEATURES = [
  { icon: <BrainCircuit className="h-6 w-6" />, color: "#06b6d4", title: "Adaptive Quizzes", desc: "Questions adjust to your skill level in real-time" },
  { icon: <Sparkles className="h-6 w-6" />, color: "#8b5cf6", title: "Gemini AI Tutor", desc: "Get personalised explanations for any B.Tech concept" },
  { icon: <TrendingUp className="h-6 w-6" />, color: "#10b981", title: "Smart Analytics", desc: "AI-generated performance reports with topic-wise breakdown" },
];

// ── Level badge ───────────────────────────────────────────────────────────────
const levelBadge = (level: string) => {
  if (level === "Strong") return "text-emerald-400 bg-emerald-400/10 border border-emerald-400/20";
  if (level === "Average") return "text-amber-400 bg-amber-400/10 border border-amber-400/20";
  return "text-rose-400 bg-rose-400/10 border border-rose-400/20";
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading, error: summaryError } = useGetDashboardSummary();
  const { data: history, isLoading: isHistoryLoading } = useGetReportHistory();
  const isLoading = isSummaryLoading || isHistoryLoading;
  const studentName = localStorage.getItem("adaptiq_student_name") || "Student";
  const firstName = studentName.split(" ")[0];

  // Compute streak from history
  const streak = (() => {
    if (!history || history.length === 0) return 0;
    const days = new Set(history.map((h) => new Date(h.attemptedAt).toDateString()));
    let count = 0;
    const d = new Date();
    while (days.has(d.toDateString())) { count++; d.setDate(d.getDate() - 1); }
    return count;
  })();

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <Skeleton className="h-10 w-72 bg-white/5" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 bg-white/5 rounded-2xl" />)}
        </div>
        <Skeleton className="h-72 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  if (summaryError || !summary) {
    return (
      <div className="flex items-center justify-center h-[50vh] text-destructive">
        Failed to load dashboard. Please try again.
      </div>
    );
  }

  const isFirstTime = summary.totalAttempts === 0;
  const lastReport = history && history.length > 0 ? history[0] : null;

  return (
    <div className="relative min-h-[80vh] space-y-8 pb-12">

      {/* ── Background orbs ──────────────────────────────────────────────── */}
      <style>{`
        @keyframes floatOrb {
          0% { transform: translateY(0px) scale(1); }
          100% { transform: translateY(-30px) scale(1.08); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(6,182,212,0.3); }
          50% { box-shadow: 0 0 40px rgba(139,92,246,0.5); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .streak-pulse { animation: pulse-glow 2s ease-in-out infinite; }
      `}</style>
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <FloatingOrb color="radial-gradient(circle,#06b6d4,#3b82f6)" size={400} top="-10%" left="-5%" delay={0} />
        <FloatingOrb color="radial-gradient(circle,#8b5cf6,#ec4899)" size={300} top="30%" left="70%" delay={2} />
        <FloatingOrb color="radial-gradient(circle,#10b981,#06b6d4)" size={250} top="65%" left="10%" delay={4} />
      </div>

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            <span className="text-xs text-emerald-400 font-medium uppercase tracking-widest">AdaptIQ Online</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
            {isFirstTime ? `Welcome, ${firstName} 👋` : `Welcome back, ${firstName}`}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {isFirstTime
              ? "Your AI-powered B.Tech learning journey starts here."
              : `You have completed ${summary.totalAttempts} quiz${summary.totalAttempts !== 1 ? "zes" : ""}. Keep the momentum going.`}
          </p>
        </div>
        <Link href="/quiz">
          <Button
            size="lg"
            className="gap-2 px-6 bg-gradient-to-r from-primary to-violet-500 hover:from-primary/90 hover:to-violet-500/90 shadow-[0_0_25px_rgba(0,191,255,0.25)] border-0 font-semibold"
            data-testid="button-new-quiz"
          >
            <BrainCircuit className="h-5 w-5" />
            {isFirstTime ? "Take Your First Quiz" : "New Quiz"}
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </motion.div>

      {/* ══════════════════════════════════════════════════════════════════════
          FIRST-TIME / EMPTY STATE
      ══════════════════════════════════════════════════════════════════════ */}
      {isFirstTime ? (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">

          {/* Hero onboarding card */}
          <motion.div variants={item}>
            <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-violet-500/5 to-transparent p-8 md:p-10">
              <div className="absolute -top-16 -right-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative flex flex-col md:flex-row items-center gap-8">
                <div className="shrink-0 w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-violet-500/20 border border-primary/20 flex items-center justify-center streak-pulse">
                  <BrainCircuit className="h-10 w-10 text-primary" />
                </div>
                <div className="flex-1 text-center md:text-left space-y-3">
                  <h2 className="text-2xl md:text-3xl font-bold text-white">
                    Start Your Learning Journey 🚀
                  </h2>
                  <p className="text-gray-400 leading-relaxed max-w-xl">
                    AdaptIQ uses Gemini AI to analyse your quiz performance and generate personalised study plans. Pick a subject, take a quiz, and get an AI-powered diagnostic report in minutes.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
                    <Link href="/quiz">
                      <Button size="lg" className="gap-2 bg-gradient-to-r from-primary to-violet-500 border-0 shadow-[0_0_20px_rgba(0,191,255,0.2)]">
                        <Zap className="h-4 w-4" /> Begin Assessment
                      </Button>
                    </Link>
                    <Link href="/chat">
                      <Button size="lg" variant="outline" className="gap-2 border-white/10 hover:bg-white/5">
                        <MessageSquare className="h-4 w-4" /> Ask AI Tutor
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Feature highlights */}
          <motion.div variants={item}>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> What AdaptIQ does for you
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {FEATURES.map((f, i) => (
                <TiltCard key={i}>
                  <div
                    className="relative overflow-hidden rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-5 h-full"
                    style={{ boxShadow: `0 0 30px ${f.color}10` }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                      style={{ background: `${f.color}20`, color: f.color, border: `1px solid ${f.color}30` }}
                    >
                      {f.icon}
                    </div>
                    <h3 className="font-semibold text-white mb-1">{f.title}</h3>
                    <p className="text-sm text-gray-400">{f.desc}</p>
                  </div>
                </TiltCard>
              ))}
            </div>
          </motion.div>

          {/* Suggested subjects */}
          <motion.div variants={item}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" /> Suggested Learning Paths
              </h2>
              <span className="text-xs text-muted-foreground">12 subjects available</span>
            </div>
            <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              {SUGGESTED_SUBJECTS.map((s, i) => (
                <Link key={i} href="/quiz">
                  <motion.div
                    whileHover={{ scale: 1.04, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    className="group relative overflow-hidden rounded-2xl border border-white/5 bg-card/40 backdrop-blur-sm p-4 text-center cursor-pointer transition-colors hover:border-white/15"
                    style={{ boxShadow: `0 0 20px ${s.color}08` }}
                  >
                    <div className="text-3xl mb-2">{s.icon}</div>
                    <div className="text-sm font-semibold text-white mb-1">{s.name}</div>
                    <div className="text-xs text-gray-500 leading-tight">{s.desc}</div>
                    <div
                      className="absolute bottom-0 left-0 right-0 h-0.5"
                      style={{ background: `linear-gradient(to right, transparent, ${s.color}, transparent)`, opacity: 0 }}
                    />
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* AI intro card */}
          <motion.div variants={item}>
            <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-transparent p-6 flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 shrink-0">
                <MessageSquare className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <h3 className="font-semibold text-violet-300 mb-1">AI Tutor is ready for you</h3>
                <p className="text-sm text-gray-400">
                  Ask anything — derivatives, binary trees, ACID properties, gradient descent. The AI Tutor explains concepts step by step, gives examples, and adjusts to your level.
                </p>
                <Link href="/chat">
                  <button className="mt-3 flex items-center gap-1.5 text-sm text-violet-400 hover:text-violet-300 font-medium transition-colors">
                    Open AI Tutor <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>

        </motion.div>

      ) : (
      /* ════════════════════════════════════════════════════════════════════
          RETURNING USER — real analytics
      ════════════════════════════════════════════════════════════════════ */
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">

          {/* Stats row */}
          <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Total Attempts */}
            <TiltCard>
              <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 rounded-full blur-2xl" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Quizzes</span>
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                    <Activity className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                </div>
                <div className="text-4xl font-black text-white" data-testid="text-total-attempts">
                  <AnimatedCounter to={summary.totalAttempts} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">attempts completed</p>
              </div>
            </TiltCard>

            {/* Average Score */}
            <TiltCard>
              <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-full blur-2xl" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Avg Score</span>
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                    <Target className="h-3.5 w-3.5 text-indigo-400" />
                  </div>
                </div>
                <div className="text-4xl font-black text-white" data-testid="text-avg-score">
                  <AnimatedCounter to={summary.averageScore} suffix="%" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary.averageScore >= 70 ? "Strong performance" : summary.averageScore >= 40 ? "Room to grow" : "Keep practicing"}
                </p>
              </div>
            </TiltCard>

            {/* Strongest Area */}
            <TiltCard>
              <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Strongest</span>
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <Trophy className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                </div>
                <div className="text-xl font-bold text-white truncate" data-testid="text-strong-area">
                  {summary.strongSubjects[0] || "—"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary.strongSubjects.length > 1 ? `+${summary.strongSubjects.length - 1} more strong` : "top subject"}
                </p>
              </div>
            </TiltCard>

            {/* Streak / Focus */}
            <TiltCard>
              <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/5 rounded-full blur-2xl" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {streak > 0 ? "Day Streak" : "Focus Area"}
                  </span>
                  <div className="p-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
                    {streak > 0 ? <Flame className="h-3.5 w-3.5 text-orange-400" /> : <BrainCircuit className="h-3.5 w-3.5 text-rose-400" />}
                  </div>
                </div>
                <div className="text-xl font-bold text-white truncate" data-testid="text-focus-area">
                  {streak > 0 ? (
                    <span className="flex items-center gap-2">
                      <AnimatedCounter to={streak} />
                      <span className="text-sm text-orange-400">🔥</span>
                    </span>
                  ) : (summary.weakSubjects[0] || "—")}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {streak > 0 ? "consecutive days" : "needs practice"}
                </p>
              </div>
            </TiltCard>
          </motion.div>

          {/* Last quiz insight banner */}
          {lastReport && (
            <motion.div variants={item}>
              <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-r from-primary/8 to-violet-500/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                    <Star className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      Last quiz: <span className="text-primary font-bold">{lastReport.overallPercentage.toFixed(0)}%</span>
                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-semibold ${levelBadge(lastReport.overallLevel)}`}>{lastReport.overallLevel}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(lastReport.attemptedAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                      {lastReport.weakTopics.length > 0 && ` · Focus on: ${lastReport.weakTopics.slice(0, 2).join(", ")}`}
                    </p>
                  </div>
                </div>
                <Link href="/quiz">
                  <Button size="sm" variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 gap-1.5 shrink-0">
                    Retake Quiz <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}

          {/* Charts + Activity */}
          <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="col-span-4 rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-white">Subject Mastery</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Average performance across disciplines</p>
              </div>
              {summary.subjectBreakdown.length > 0 ? (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.subjectBreakdown} barSize={28}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="subject" stroke="#555" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#555" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
                      <Tooltip
                        cursor={{ fill: "rgba(255,255,255,0.04)" }}
                        contentStyle={{ backgroundColor: "#0d1117", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", fontSize: 12 }}
                        labelStyle={{ color: "#fff" }}
                        formatter={(v: number) => [`${v}%`, "Avg Score"]}
                      />
                      <Bar dataKey="avgScore" radius={[6, 6, 0, 0]}>
                        {summary.subjectBreakdown.map((entry, i) => (
                          <rect
                            key={i}
                            fill={entry.avgScore >= 70 ? "#10b981" : entry.avgScore >= 40 ? "#f59e0b" : "#ef4444"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[260px] flex items-center justify-center text-muted-foreground text-sm">
                  No data yet — take a quiz to see your mastery
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="col-span-3 rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-white">Recent Activity</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Latest quiz attempts</p>
              </div>
              <div className="space-y-4">
                {summary.recentActivity.map((a, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{a.label}</p>
                      <p className="text-xs text-muted-foreground">{new Date(a.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${a.score >= 70 ? "bg-emerald-500/10 text-emerald-400" : a.score >= 40 ? "bg-amber-500/10 text-amber-400" : "bg-rose-500/10 text-rose-400"}`}>
                      {a.score}%
                    </span>
                  </motion.div>
                ))}
                {summary.recentActivity.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">No activity yet</p>
                )}
              </div>
            </div>
          </motion.div>

          {/* Weak + Strong topics */}
          {(summary.weakSubjects.length > 0 || summary.strongSubjects.length > 0) && (
            <motion.div variants={item} className="grid gap-4 md:grid-cols-2">
              {summary.weakSubjects.length > 0 && (
                <div className="rounded-2xl border border-rose-500/15 bg-rose-500/5 backdrop-blur-md p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-rose-500/10">
                        <AlertTriangle className="h-4 w-4 text-rose-400" />
                      </div>
                      <h3 className="font-semibold text-rose-300 text-sm">Needs Improvement</h3>
                    </div>
                    <Link href="/quiz">
                      <button className="text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1">
                        Practice <ArrowRight className="h-3 w-3" />
                      </button>
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {summary.weakSubjects.map((s) => (
                      <span key={s} className="text-xs px-2.5 py-1.5 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20 font-medium">{s}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">Tip: Focus 20 min daily on these topics for fast improvement.</p>
                </div>
              )}

              {summary.strongSubjects.length > 0 && (
                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/5 backdrop-blur-md p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-emerald-500/10">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      </div>
                      <h3 className="font-semibold text-emerald-300 text-sm">Strong Topics</h3>
                    </div>
                    <Link href="/chat">
                      <button className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1">
                        Advance <ArrowRight className="h-3 w-3" />
                      </button>
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {summary.strongSubjects.map((s) => (
                      <span key={s} className="text-xs px-2.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">{s}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">Try advanced-level quizzes or competitive problems in these areas.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* AI Suggestions panel */}
          <motion.div variants={item}>
            <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-transparent backdrop-blur-md p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="p-3 rounded-2xl bg-violet-500/10 border border-violet-500/20 shrink-0">
                <Sparkles className="h-6 w-6 text-violet-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-white mb-1">Get personalised AI guidance</h3>
                <p className="text-sm text-gray-400">
                  Your AI Tutor knows your weak topics. Ask it to explain concepts, walk through examples, or suggest a study plan based on your quiz history.
                </p>
              </div>
              <Link href="/chat">
                <Button variant="outline" className="gap-2 border-violet-500/30 text-violet-300 hover:bg-violet-500/10 shrink-0">
                  <MessageSquare className="h-4 w-4" /> Open AI Tutor
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Diagnostic History */}
          {history && history.length > 0 && (
            <motion.div variants={item}>
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Diagnostic History
              </h2>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {history.slice(0, 6).map((report, i) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i }}
                    whileHover={{ scale: 1.01 }}
                    className="rounded-2xl border border-white/5 bg-card/50 backdrop-blur-md p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        {new Date(report.attemptedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${levelBadge(report.overallLevel)}`}>
                        {report.overallLevel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${report.overallPercentage}%`,
                            background: report.overallPercentage >= 70 ? "#10b981" : report.overallPercentage >= 40 ? "#f59e0b" : "#ef4444",
                          }}
                        />
                      </div>
                      <span className="text-sm font-bold text-white">{report.overallPercentage.toFixed(0)}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {report.totalScore}/{report.totalQuestions} correct
                      {report.weakTopics.length > 0 && ` · Weak: ${report.weakTopics.slice(0, 2).join(", ")}`}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

        </motion.div>
      )}
    </div>
  );
}
