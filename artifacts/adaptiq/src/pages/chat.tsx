import { useState, useRef, useEffect } from "react";
import { useAskAi } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BrainCircuit, Send, User } from "lucide-react";

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: "System online. I am your adaptive AI tutor. What concept shall we explore today?"
    }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const askAi = useAskAi();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || askAi.isPending) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput("");

    // Context from last report if available
    let contextStr = undefined;
    try {
      const stored = localStorage.getItem("adaptiq_latest_report");
      if (stored) {
        const report = JSON.parse(stored);
        contextStr = `The student's weakest topics are: ${report.weakTopics.join(', ')}.`;
      }
    } catch (e) {}

    askAi.mutate({ 
      data: { message: userMessage.content, context: contextStr } 
    }, {
      onSuccess: (response) => {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'ai',
          content: response.reply
        }]);
      }
    });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-4xl mx-auto w-full">
      <div className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white">Neural Interface</h1>
        <p className="text-muted-foreground mt-1">Direct query line to the AI Tutor.</p>
      </div>

      <Card className="flex-1 flex flex-col bg-card/40 border-white/10 backdrop-blur-md overflow-hidden">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-6"
        >
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'ai' && (
                <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30 text-primary">
                  <BrainCircuit className="h-5 w-5" />
                </div>
              )}
              <div 
                className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center shrink-0 border border-white/10 text-muted-foreground">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}
          {askAi.isPending && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30 text-primary">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-gray-400 rounded-tl-sm flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-white/10 bg-black/20">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query the system..."
              className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-primary h-12"
              disabled={askAi.isPending}
              data-testid="input-chat"
            />
            <Button 
              type="submit" 
              size="icon" 
              className="h-12 w-12 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={!input.trim() || askAi.isPending}
              data-testid="button-send-chat"
            >
              <Send className="h-5 w-5" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
