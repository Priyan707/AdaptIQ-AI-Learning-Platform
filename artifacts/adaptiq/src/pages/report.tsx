import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BrainCircuit, AlertTriangle, CheckCircle2, ChevronRight, Activity } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import type { AnalysisReport } from "@workspace/api-client-react";

const COLORS = ['hsl(var(--primary))', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function Report() {
  const [, setLocation] = useLocation();
  const [report, setReport] = useState<AnalysisReport | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("adaptiq_latest_report");
      if (stored) {
        setReport(JSON.parse(stored));
      } else {
        setLocation("/dashboard");
      }
    } catch (e) {
      setLocation("/dashboard");
    }
  }, [setLocation]);

  if (!report) return null;

  const topicData = Object.entries(report.reportByTopic).map(([name, data]) => ({
    name,
    value: data.percentage,
    correct: data.correct,
    total: data.total
  }));

  const getLevelColor = (level: string) => {
    if (level === 'Strong') return 'text-emerald-500 bg-emerald-500/10';
    if (level === 'Average') return 'text-amber-500 bg-amber-500/10';
    return 'text-rose-500 bg-rose-500/10';
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            Diagnostic Report
          </h1>
          <p className="text-muted-foreground mt-1">
            Analysis complete. Attempted at {new Date(report.attemptedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/chat">
            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
              Discuss with AI Tutor
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card/40 border-white/5 flex flex-col justify-center items-center py-8 text-center">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Overall Proficiency</p>
          <div className="text-6xl font-bold text-white mb-2 shadow-primary drop-shadow-[0_0_20px_rgba(0,191,255,0.3)]">
            {report.overallPercentage.toFixed(0)}%
          </div>
          <div className={`px-4 py-1 rounded-full text-sm font-semibold uppercase tracking-wider ${getLevelColor(report.overallLevel)}`}>
            {report.overallLevel}
          </div>
        </Card>
        
        <Card className="bg-card/40 border-white/5 md:col-span-2 p-6 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-white mb-4">AI Recommendations</h3>
          <ul className="space-y-3">
            {report.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-3 text-gray-300">
                <ChevronRight className="h-5 w-5 text-primary shrink-0" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-card/40 border-white/5">
          <CardHeader>
            <CardTitle>Topic Distribution</CardTitle>
            <CardDescription>Relative performance across assessed areas</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={topicData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#888', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#666' }} />
                <Radar name="Score" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.4} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }}
                  itemStyle={{ color: '#fff' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card/40 border-white/5">
          <CardHeader>
            <CardTitle>Detailed Breakdown</CardTitle>
            <CardDescription>Accuracy by specific topic</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(report.reportByTopic).map(([topic, data]) => (
                <div key={topic} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-white">{topic}</span>
                    <span className="text-muted-foreground">{data.correct} / {data.total} ({data.percentage.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        data.level === 'Strong' ? 'bg-emerald-500' : 
                        data.level === 'Average' ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${data.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
