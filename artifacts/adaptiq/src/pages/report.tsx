import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  BrainCircuit, AlertTriangle, CheckCircle2, ChevronRight,
  Activity, Sparkles, TrendingUp, Target, BookOpen, MessageSquare,
  Award, Zap, ArrowRight
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Tooltip as RechartsTooltip,
  PieChart, Pie, Cell
} from "recharts";
import type { AnalysisReport } from "@workspace/api-client-react";

const PIE_COLORS = ["#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#3b82f6"];

function CircularProgress({ value, size = 160 }: { value: number; size?: number }) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(value), 300);
    return () => clearTimeout(timer);
  }, [value]);

  const strokeDashoffset = circumference - (animated / 100) * circumference;
  const color = value >= 70 ? "#10b981" : value >= 40 ? "#f59e0b" : "#ef4444";
  const glowColor = value >= 70 ? "rgba(16,185,129,0.4)" : value >= 40 ? "rgba(245,158,11,0.4)" : "rgba(239,68,68,0.4)";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 8px ${glowColor})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black text-white" style={{ textShadow: `0 0 20px ${glowColor}` }}>
          {value}%
        </span>
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">Score</span>
      </div>
    </div>
  );
}

function AnimatedBar({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), 400 + delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return (
    <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{ width: `${width}%`, backgroundColor: color, transition: "width 1s cubic-bezier(0.4,0,0.2,1)", boxShadow: `0 0 8px ${color}60` }}
      />
    </div>
  );
}

function TypewriterText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState("");
  const indexRef = useRef(0);

  useEffect(() => {
    setDisplayed("");
    indexRef.current = 0;
    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayed(text.slice(0, indexRef.current + 1));
        indexRef.current++;
      } else {
        clearInterval(interval);
      }
    }, 18);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayed}<span className="inline-block w-0.5 h-4 bg-primary animate-pulse ml-0.5 align-middle" /></span>;
}

export default function Report() {
  const [, setLocation] = useLocation();
  const [report, setReport] = useState<AnalysisReport | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("adaptiq_latest_report");
      if (stored) setReport(JSON.parse(stored));
      else setLocation("/dashboard");
    } catch (_e) {
      setLocation("/dashboard");
    }
  }, [setLocation]);

  if (!report) return null;

  const topicData = Object.entries(report.reportByTopic).map(([name, data]) => ({
    name,
    value: data.percentage,
    correct: data.correct,
    total: data.total,
    level: data.level,
  }));

  const pieData = topicData.map((t) => ({ name: t.name, value: Math.max(t.value, 5) }));

  const getLevelBadge = (level: string) => {
    if (level === "Strong") return "text-emerald-400 bg-emerald-400/10 border border-emerald-400/20";
    if (level === "Average") return "text-amber-400 bg-amber-400/10 border border-amber-400/20";
    return "text-rose-400 bg-rose-400/10 border border-rose-400/20";
  };

  const getBarColor = (level: string) => {
    if (level === "Strong") return "#10b981";
    if (level === "Average") return "#f59e0b";
    return "#ef4444";
  };

  const difficultyNext = report.recommendedDifficulty;
  const difficultyMeta: Record<string, { label: string; color: string; icon: React.ReactElement }> = {
    easy: { label: "Beginner", color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10", icon: <BookOpen className="h-4 w-4" /> },
    medium: { label: "Intermediate", color: "text-amber-400 border-amber-400/30 bg-amber-400/10", icon: <Target className="h-4 w-4" /> },
    hard: { label: "Advanced", color: "text-rose-400 border-rose-400/30 bg-rose-400/10", icon: <Zap className="h-4 w-4" /> },
  };

  const handleAskTutor = () => {
    const weakContext = report.weakTopics.length > 0
      ? `I just completed a quiz. My weak topics are: ${report.weakTopics.join(", ")}. Can you help me understand these better?`
      : `I just completed a quiz with ${report.overallPercentage}% score. Can you give me tips to improve further?`;
    localStorage.setItem("adaptiq_chat_context", weakContext);
    setLocation("/chat");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full animate-in fade-in duration-700 pb-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Activity className="h-7 w-7 text-primary" />
            Performance Report
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Analysis completed · {new Date(report.attemptedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            onClick={handleAskTutor}
            className="bg-primary/20 border border-primary/40 text-primary hover:bg-primary/30 gap-2"
            variant="outline"
          >
            <MessageSquare className="h-4 w-4" />
            Ask AI Tutor
          </Button>
          <Link href="/quiz">
            <Button variant="outline" className="border-white/10 hover:bg-white/5 gap-2">
              <ArrowRight className="h-4 w-4" />
              Retake Quiz
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button className="gap-2">
              Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Top summary row */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Circular progress */}
        <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-md p-6 flex flex-col items-center justify-center gap-4">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CircularProgress value={report.overallPercentage} />
          <div className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-widest ${getLevelBadge(report.overallLevel)}`}>
            {report.overallLevel}
          </div>
        </div>

        {/* Score stats */}
        <div className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md p-6 space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Quiz Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Correct Answers</span>
              <span className="font-bold text-white text-lg">{report.totalScore} / {report.totalQuestions}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Accuracy</span>
              <span className="font-bold text-primary">{report.overallPercentage}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Subjects Tested</span>
              <span className="font-bold text-white">{Object.keys(report.reportByTopic).length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Recommended Level</span>
              <span className={`flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1 rounded-lg border ${difficultyMeta[difficultyNext]?.color}`}>
                {difficultyMeta[difficultyNext]?.icon}
                {difficultyMeta[difficultyNext]?.label}
              </span>
            </div>
          </div>
        </div>

        {/* Strong & Weak summary */}
        <div className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md p-6 space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Topic Overview</h3>
          {report.strongTopics.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                <CheckCircle2 className="h-3.5 w-3.5" /> Strong Areas
              </div>
              <div className="flex flex-wrap gap-1.5">
                {report.strongTopics.map((t) => (
                  <span key={t} className="text-xs px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{t}</span>
                ))}
              </div>
            </div>
          )}
          {report.weakTopics.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider">
                <AlertTriangle className="h-3.5 w-3.5" /> Needs Focus
              </div>
              <div className="flex flex-wrap gap-1.5">
                {report.weakTopics.map((t) => (
                  <span key={t} className="text-xs px-2 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">{t}</span>
                ))}
              </div>
            </div>
          )}
          {report.weakTopics.length === 0 && report.strongTopics.length === 0 && (
            <p className="text-muted-foreground text-sm">Average performance across all topics.</p>
          )}
        </div>
      </div>

      {/* AI Insight */}
      {report.aiInsight && (
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-violet-500/5 to-transparent backdrop-blur-md p-6">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-primary uppercase tracking-wider">AI-Powered Insight</h3>
              <p className="text-gray-300 leading-relaxed">
                <TypewriterText text={report.aiInsight} />
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charts row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Radar chart */}
        <div className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-white">Topic Distribution</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Relative performance across assessed areas</p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={topicData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="name" tick={{ fill: "#777", fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#555", fontSize: 10 }} />
                <Radar name="Score" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.25} strokeWidth={2} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value: number) => [`${value}%`, "Score"]}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart */}
        <div className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-white">Score Breakdown</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Proportional score by subject</p>
          </div>
          <div className="flex items-center gap-4 h-[260px]">
            <div className="flex-1 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius="50%" outerRadius="80%" paddingAngle={3} dataKey="value">
                    {pieData.map((_entry, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="transparent" />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                    itemStyle={{ color: "#fff" }}
                    formatter={(value: number, _name: string, props: { payload?: { name?: string } }) => [`${value}%`, props?.payload?.name ?? ""]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 shrink-0">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                  <span className="text-gray-400 truncate max-w-[100px]">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Topic progress bars */}
      <div className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md p-6">
        <div className="mb-5">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Detailed Topic Breakdown
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Accuracy by subject with performance level</p>
        </div>
        <div className="space-y-5">
          {Object.entries(report.reportByTopic).map(([topic, data], i) => (
            <div key={topic} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-white text-sm">{topic}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getLevelBadge(data.level)}`}>
                    {data.level}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {data.correct}/{data.total} · <span className="text-white font-semibold">{data.percentage}%</span>
                </span>
              </div>
              <AnimatedBar value={data.percentage} color={getBarColor(data.level)} delay={i * 80} />
            </div>
          ))}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="grid gap-4 md:grid-cols-2">
        {report.weakTopics.length > 0 && (
          <div className="rounded-2xl border border-rose-500/15 bg-rose-500/5 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-rose-500/10">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
              </div>
              <h3 className="font-semibold text-rose-300">Improvement Plan</h3>
            </div>
            <ul className="space-y-3">
              {report.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-gray-300">
                  <ChevronRight className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}

        {report.strongTopics.length > 0 && (
          <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/5 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10">
                <Award className="h-4 w-4 text-emerald-400" />
              </div>
              <h3 className="font-semibold text-emerald-300">Keep Building</h3>
            </div>
            <div className="space-y-3">
              {report.strongTopics.map((topic) => (
                <div key={topic} className="flex items-start gap-3 text-sm text-gray-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>You are strong in <span className="text-emerald-400 font-medium">{topic}</span>. Try advanced-level problems to challenge yourself further.</span>
                </div>
              ))}
              {difficultyNext === "hard" && (
                <div className="flex items-start gap-3 text-sm text-gray-300">
                  <Zap className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>You are ready for competitive-level questions. Consider exploring research papers or coding contests.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {report.weakTopics.length === 0 && report.strongTopics.length === 0 && (
          <div className="md:col-span-2 rounded-2xl border border-amber-500/15 bg-amber-500/5 p-6 space-y-3">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-amber-400" />
              <h3 className="font-semibold text-amber-300">Recommendations</h3>
            </div>
            <ul className="space-y-2">
              {report.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-gray-300">
                  <ChevronRight className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-violet-500/5 to-transparent p-6 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 space-y-1">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Need help with your weak topics?
          </h3>
          <p className="text-muted-foreground text-sm">
            Ask the AI Tutor to explain any concept, walk through examples, and suggest practice methods tailored to your gaps.
          </p>
        </div>
        <Button
          size="lg"
          onClick={handleAskTutor}
          className="shrink-0 shadow-[0_0_20px_rgba(0,191,255,0.2)] gap-2"
        >
          <MessageSquare className="h-4 w-4" />
          Open AI Tutor
        </Button>
      </div>

    </div>
  );
}
