import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  BrainCircuit,
  BarChart,
  MessageSquare,
  LogOut,
  Menu,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, color: "#06b6d4" },
  { href: "/quiz", label: "Quiz", icon: BrainCircuit, color: "#8b5cf6" },
  { href: "/report", label: "Report", icon: BarChart, color: "#10b981" },
  { href: "/chat", label: "AI Tutor", icon: MessageSquare, color: "#f59e0b" },
];

function SidebarContent({ location, onLogout }: { location: string; onLogout: () => void }) {
  return (
    <div className="flex h-full flex-col relative">
      {/* Ambient glow at top */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/8 to-transparent pointer-events-none" />

      {/* Logo */}
      <div className="flex h-[60px] items-center px-5 border-b border-white/5 relative z-10">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="relative w-8 h-8 flex items-center justify-center">
            <div className="absolute inset-0 rounded-lg bg-primary/20 group-hover:bg-primary/30 transition-colors duration-300" />
            <div className="absolute inset-0 rounded-lg border border-primary/30 group-hover:border-primary/60 transition-colors duration-300" />
            <div className="absolute inset-0 rounded-lg bg-primary/10 blur-sm group-hover:blur-md transition-all duration-300" />
            <BrainCircuit className="h-4.5 w-4.5 text-primary relative z-10" />
          </div>
          <div>
            <span className="text-base font-black tracking-tight text-white">AdaptIQ</span>
            <div className="flex items-center gap-1 -mt-0.5">
              <Zap className="h-2.5 w-2.5 text-primary" />
              <span className="text-[9px] text-primary/70 font-medium uppercase tracking-widest">AI Learning</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-auto py-4 px-3 space-y-1 relative z-10">
        <p className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest px-3 mb-3">Navigation</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 cursor-pointer group ${
                  isActive
                    ? "text-white"
                    : "text-muted-foreground hover:text-white hover:bg-white/5"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                {/* Active background */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${item.color}15`, borderColor: `${item.color}30` }}
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  >
                    <div
                      className="absolute inset-0 rounded-xl border"
                      style={{ borderColor: `${item.color}25` }}
                    />
                  </motion.div>
                )}
                {/* Left bar */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-bar"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
                    style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }}
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
                <div
                  className="relative z-10 flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200"
                  style={isActive ? { background: `${item.color}20`, color: item.color } : {}}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="relative z-10 text-sm font-medium">{item.label}</span>
                {isActive && (
                  <div
                    className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full"
                    style={{ background: item.color, boxShadow: `0 0 6px ${item.color}` }}
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-white/5 relative z-10">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-white hover:bg-rose-500/10 hover:border-rose-500/20 border border-transparent transition-all duration-200 text-sm font-medium group"
          data-testid="button-logout"
        >
          <div className="w-7 h-7 rounded-lg flex items-center justify-center group-hover:bg-rose-500/15 transition-colors">
            <LogOut className="h-4 w-4" />
          </div>
          Sign out
        </button>
      </div>
    </div>
  );
}

export function Layout({ children }: LayoutProps) {
  const [location, setLocation] = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
    const studentName = localStorage.getItem("adaptiq_student_name");
    if (!studentName && location !== "/") {
      setLocation("/");
    }
  }, [location, setLocation]);

  const handleLogout = () => {
    localStorage.removeItem("adaptiq_student_name");
    setLocation("/");
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr] bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col border-r border-white/5 bg-black/40 backdrop-blur-xl">
        <SidebarContent location={location} onLogout={handleLogout} />
      </aside>

      <div className="flex flex-col">
        {/* Mobile topbar */}
        <header className="md:hidden flex h-14 items-center gap-4 px-4 border-b border-white/5 bg-black/60 backdrop-blur-xl">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-white border border-white/10 h-9 w-9">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[260px] bg-black/90 backdrop-blur-xl border-white/5 text-white">
              <SidebarContent location={location} onLogout={handleLogout} />
            </SheetContent>
          </Sheet>
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <BrainCircuit className="h-5 w-5 text-primary" />
            <span className="text-base font-black tracking-tight text-white">AdaptIQ</span>
          </Link>
        </header>

        {/* Page content */}
        <main className="flex flex-1 flex-col p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex-1"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
