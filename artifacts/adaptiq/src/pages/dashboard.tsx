import { useGetDashboardSummary, useGetReportHistory } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BrainCircuit, Target, Activity, Trophy, ArrowRight, History } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading, error: summaryError } = useGetDashboardSummary();
  const { data: history, isLoading: isHistoryLoading } = useGetReportHistory();
  
  const isLoading = isSummaryLoading || isHistoryLoading;
  const studentName = localStorage.getItem("adaptiq_student_name") || "Student";

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-10 w-64 mb-2 bg-white/5" />
          <Skeleton className="h-5 w-96 bg-white/5" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 w-full bg-white/5" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-96 w-full bg-white/5" />
          <Skeleton className="h-96 w-full bg-white/5" />
        </div>
      </div>
    );
  }

  if (summaryError || !summary) {
    return (
      <div className="flex items-center justify-center h-[50vh] text-destructive">
        Failed to load dashboard data. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Welcome back, {studentName}</h1>
          <p className="text-muted-foreground mt-1">Here is your cognitive performance overview.</p>
        </div>
        <Link href="/quiz" className="shrink-0">
          <Button size="lg" className="gap-2 shadow-[0_0_15px_rgba(0,191,255,0.2)]" data-testid="button-new-quiz">
            <BrainCircuit className="h-5 w-5" />
            Initialize Quiz
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Attempts</CardTitle>
            <Activity className="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white" data-testid="text-total-attempts">{summary.totalAttempts}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
            <Target className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white" data-testid="text-avg-score">{summary.averageScore.toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Strongest Area</CardTitle>
            <Trophy className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-white truncate" data-testid="text-strong-area">
              {summary.strongSubjects[0] || "N/A"}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Focus Area</CardTitle>
            <BrainCircuit className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-white truncate" data-testid="text-focus-area">
              {summary.weakSubjects[0] || "N/A"}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Subject Mastery</CardTitle>
            <CardDescription>Average performance across disciplines</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.subjectBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="subject" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="avgScore" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="col-span-3 bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest neural synchronizations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {summary.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-primary mr-4" />
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-medium leading-none text-white">{activity.label}</p>
                    <p className="text-sm text-muted-foreground">{new Date(activity.date).toLocaleDateString()}</p>
                  </div>
                  <div className="font-medium text-white">{activity.score}%</div>
                </div>
              ))}
              {summary.recentActivity.length === 0 && (
                <div className="text-center text-muted-foreground py-8">No recent activity</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold tracking-tight text-white mb-4">Diagnostic History</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {history?.map((report) => (
            <Card key={report.id} className="bg-card/50 border-white/5 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Attempt {new Date(report.attemptedAt).toLocaleDateString()}</CardTitle>
                <CardDescription>Score: {report.overallPercentage.toFixed(0)}% • Level: {report.overallLevel}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Weak areas: {report.weakTopics.slice(0, 2).join(', ') || 'None'}
                </div>
              </CardContent>
            </Card>
          ))}
          {(!history || history.length === 0) && (
            <div className="col-span-3 text-center text-muted-foreground py-8">No diagnostic history available</div>
          )}
        </div>
      </div>
    </div>
  );
}
