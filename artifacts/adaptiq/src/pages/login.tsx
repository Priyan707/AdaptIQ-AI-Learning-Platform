import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { BrainCircuit, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [name, setName] = useState("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
    if (localStorage.getItem("adaptiq_student_name")) {
      setLocation("/dashboard");
    }
  }, [setLocation]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      localStorage.setItem("adaptiq_student_name", name.trim());
      setLocation("/dashboard");
    }
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background ambient effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] opacity-50" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[128px] opacity-50" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
      </div>

      <div className="z-10 w-full max-w-md p-8 bg-card/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-16 w-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 ring-1 ring-primary/50 shadow-[0_0_30px_rgba(0,191,255,0.3)]">
            <BrainCircuit className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">AdaptIQ</h1>
          <p className="text-muted-foreground">Intelligent Adaptive Learning Engine</p>
        </div>

        <form onSubmit={handleStart} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-gray-300">
              Operator Designation
            </label>
            <Input
              id="name"
              placeholder="Enter your name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-black/50 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-primary h-12 text-lg"
              data-testid="input-name"
              required
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full text-lg h-12 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(0,191,255,0.2)] transition-all hover:shadow-[0_0_30px_rgba(0,191,255,0.4)]"
            data-testid="button-start-learning"
            disabled={!name.trim()}
          >
            Initialize Session
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
