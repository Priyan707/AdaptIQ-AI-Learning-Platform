import { useState, useRef, useEffect, useCallback } from "react";
import {
  useListGeminiConversations,
  useCreateGeminiConversation,
  useDeleteGeminiConversation,
  useListGeminiMessages,
  getListGeminiConversationsQueryKey,
  getListGeminiMessagesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BrainCircuit, Send, User, Plus, Trash2, Mic, MicOff, Copy, Check, MessageSquare, Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "Explain derivatives simply",
  "What is gradient descent?",
  "How do neural networks learn?",
  "Solve matrix multiplication step by step",
  "What is overfitting and how to fix it?",
  "Explain integration with an example",
];

// ── Dot typing indicator ────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-primary/70"
          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

// ── Single message bubble ───────────────────────────────────────────────────
function MessageBubble({
  msg,
  onCopy,
  copiedId,
}: {
  msg: Message;
  onCopy: (id: string, content: string) => void;
  copiedId: string | null;
}) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, x: isUser ? 10 : -10 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex gap-3 group ${isUser ? "justify-end" : "justify-start"}`}
      data-testid={`message-${msg.id}`}
    >
      {!isUser && (
        <div className="relative shrink-0 mt-1">
          <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
            <BrainCircuit className="h-4 w-4" />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-background" />
        </div>
      )}

      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-gradient-to-br from-primary to-violet-500 text-white rounded-tr-sm shadow-[0_4px_20px_rgba(0,191,255,0.2)]"
              : "bg-white/5 border border-white/10 text-gray-200 rounded-tl-sm backdrop-blur-sm"
          }`}
        >
          {msg.content}
        </div>

        {!isUser && (
          <button
            onClick={() => onCopy(msg.id, msg.content)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-200 px-1 py-0.5 rounded hover:bg-white/5"
            data-testid={`button-copy-${msg.id}`}
          >
            {copiedId === msg.id ? (
              <><Check className="h-3 w-3 text-emerald-400" /><span className="text-emerald-400">Copied</span></>
            ) : (
              <><Copy className="h-3 w-3" /> Copy</>
            )}
          </button>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0 text-violet-300 mt-1">
          <User className="h-4 w-4" />
        </div>
      )}
    </motion.div>
  );
}

export default function Chat() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const conversations = useListGeminiConversations();
  const createConv = useCreateGeminiConversation();
  const deleteConv = useDeleteGeminiConversation();

  const messages = useListGeminiMessages(activeConvId!, {
    query: {
      enabled: !!activeConvId,
      queryKey: getListGeminiMessagesQueryKey(activeConvId!),
    },
  });

  useEffect(() => {
    if (messages.data) {
      setLocalMessages(
        messages.data.map((m) => ({
          id: String(m.id),
          role: m.role as "user" | "assistant",
          content: m.content,
        }))
      );
    }
  }, [messages.data]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [localMessages, streamingContent]);

  // Pre-fill from report context
  useEffect(() => {
    const ctx = localStorage.getItem("adaptiq_chat_context");
    if (ctx) {
      setInput(ctx);
      localStorage.removeItem("adaptiq_chat_context");
    }
  }, []);

  const handleNewConversation = async () => {
    const title = `Session ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    createConv.mutate(
      { data: { title } },
      {
        onSuccess: (conv) => {
          queryClient.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() });
          setActiveConvId(conv.id);
          setLocalMessages([]);
          setStreamingContent("");
        },
      }
    );
  };

  const handleDeleteConversation = (id: number) => {
    deleteConv.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() });
          if (activeConvId === id) {
            setActiveConvId(null);
            setLocalMessages([]);
          }
        },
      }
    );
  };

  const handleSend = useCallback(
    async (text?: string) => {
      const content = (text ?? input).trim();
      if (!content || isStreaming) return;

      if (!activeConvId) {
        toast({ title: "No conversation selected", description: "Create a new session first.", variant: "destructive" });
        return;
      }

      setInput("");
      setLocalMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content }]);
      setStreamingContent("");
      setIsStreaming(true);

      try {
        const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
        const response = await fetch(
          `${basePath}/api/gemini/conversations/${activeConvId}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content }),
          }
        );

        if (!response.ok || !response.body) throw new Error("Stream failed");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split("\n")) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) { accumulated += data.content; setStreamingContent(accumulated); }
              if (data.done || data.error) {
                if (data.error) throw new Error(data.error);
                setLocalMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: accumulated }]);
                setStreamingContent("");
                queryClient.invalidateQueries({ queryKey: getListGeminiMessagesQueryKey(activeConvId) });
              }
            } catch { /* skip malformed */ }
          }
        }
      } catch (err) {
        toast({ title: "AI Tutor error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
        setStreamingContent("");
      } finally {
        setIsStreaming(false);
        inputRef.current?.focus();
      }
    },
    [input, isStreaming, activeConvId, queryClient, toast]
  );

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleVoice = () => {
    if (!("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      toast({ title: "Voice not supported", description: "Use Chrome for voice input.", variant: "destructive" });
      return;
    }
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return; }
    const w = window as any;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => { setInput(e.results[0][0].transcript); setIsListening(false); };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const showStreaming = isStreaming && streamingContent;
  const showThinking = isStreaming && !streamingContent;

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-3 max-w-7xl mx-auto w-full">

      {/* ── Conversation sidebar ─────────────────────────────────────── */}
      <div className="w-60 shrink-0 flex flex-col gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleNewConversation}
          disabled={createConv.isPending}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-primary to-violet-500 text-white text-sm font-semibold shadow-[0_0_20px_rgba(0,191,255,0.2)] hover:shadow-[0_0_30px_rgba(0,191,255,0.35)] transition-shadow disabled:opacity-50"
          data-testid="button-new-conversation"
        >
          <Plus className="h-4 w-4" />
          New Session
        </motion.button>

        <div className="flex-1 rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl overflow-hidden">
          <ScrollArea className="h-full p-2">
            {conversations.isLoading && (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full rounded-xl bg-white/5" />)}
              </div>
            )}
            {!conversations.isLoading && (!conversations.data || conversations.data.length === 0) && (
              <div className="text-center text-muted-foreground text-xs py-10 px-3 space-y-2">
                <MessageSquare className="h-6 w-6 mx-auto opacity-30" />
                <p>No sessions yet</p>
              </div>
            )}
            <AnimatePresence>
              {conversations.data?.map((conv, i) => {
                const isActive = activeConvId === conv.id;
                return (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ delay: i * 0.04 }}
                    className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-all duration-200 mb-1 ${
                      isActive
                        ? "bg-primary/15 border border-primary/25 text-white"
                        : "hover:bg-white/5 text-muted-foreground hover:text-white border border-transparent"
                    }`}
                    onClick={() => { setActiveConvId(conv.id); setStreamingContent(""); }}
                    data-testid={`conv-item-${conv.id}`}
                  >
                    <MessageSquare className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-primary" : ""}`} />
                    <span className="flex-1 text-xs truncate font-medium">{conv.title}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteConversation(conv.id); }}
                      className="opacity-0 group-hover:opacity-100 text-red-400/70 hover:text-red-400 transition-all p-0.5 rounded hover:bg-red-400/10"
                      data-testid={`button-delete-conv-${conv.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </ScrollArea>
        </div>
      </div>

      {/* ── Main chat panel ──────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5 bg-black/20">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-background shadow-[0_0_6px_rgba(52,211,153,0.7)]" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-tight">AI Tutor</p>
            <p className="text-[10px] text-emerald-400 font-medium">
              {isStreaming ? "Thinking..." : "Online · Powered by Gemini"}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary/50" />
            <span className="text-xs text-muted-foreground">gemini-2.5-flash</span>
          </div>
        </div>

        {/* Body */}
        {!activeConvId ? (
          /* ── No session selected ── */
          <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <BrainCircuit className="h-10 w-10 text-primary" />
              </div>
              <div className="absolute inset-0 rounded-2xl bg-primary/5 blur-xl" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-xl font-bold text-white">Start a Session</h2>
              <p className="text-sm text-muted-foreground max-w-xs">
                Create a new session to chat with your AI tutor. Each session remembers your conversation.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full max-w-md">
              {SUGGESTED_PROMPTS.slice(0, 4).map((prompt) => (
                <motion.button
                  key={prompt}
                  whileHover={{ scale: 1.02, borderColor: "rgba(0,191,255,0.4)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={async () => {
                    const title = `Session ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
                    createConv.mutate(
                      { data: { title } },
                      {
                        onSuccess: (conv) => {
                          queryClient.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() });
                          setActiveConvId(conv.id);
                          setLocalMessages([]);
                          setTimeout(() => handleSend(prompt), 100);
                        },
                      }
                    );
                  }}
                  className="text-left px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-muted-foreground hover:text-white transition-all"
                  data-testid={`suggested-prompt-${prompt.slice(0, 10)}`}
                >
                  {prompt}
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* ── Messages ── */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.isLoading && (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-14 w-2/3 rounded-2xl bg-white/5" />
                  ))}
                </div>
              )}

              <AnimatePresence initial={false}>
                {localMessages.map((msg) => (
                  <MessageBubble key={msg.id} msg={msg} onCopy={handleCopy} copiedId={copiedId} />
                ))}
              </AnimatePresence>

              {/* Streaming bubble */}
              {showStreaming && (
                <motion.div
                  initial={{ opacity: 0, y: 10, x: -10 }}
                  animate={{ opacity: 1, y: 0, x: 0 }}
                  className="flex gap-3 justify-start"
                >
                  <div className="relative shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                      <BrainCircuit className="h-4 w-4" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-background" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/5 border border-white/10 text-gray-200 text-sm leading-relaxed max-w-[75%] whitespace-pre-wrap backdrop-blur-sm">
                    {streamingContent}
                    <span className="inline-block w-1.5 h-4 bg-primary/70 ml-1 animate-pulse rounded-sm align-middle" />
                  </div>
                </motion.div>
              )}

              {/* Thinking dots */}
              {showThinking && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 justify-start"
                >
                  <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0 mt-1">
                    <BrainCircuit className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white/5 border border-white/10 backdrop-blur-sm">
                    <TypingDots />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Prompt chips */}
            {localMessages.length === 0 && !isStreaming && (
              <div className="px-4 pb-2 flex gap-2 flex-wrap">
                {SUGGESTED_PROMPTS.map((p) => (
                  <motion.button
                    key={p}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSend(p)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground hover:text-white hover:border-primary/40 hover:bg-primary/5 transition-all"
                    data-testid={`prompt-chip-${p.slice(0, 10)}`}
                  >
                    {p}
                  </motion.button>
                ))}
              </div>
            )}

            {/* ── Input bar ── */}
            <div className="p-4 border-t border-white/5 bg-black/20">
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex gap-2 items-center"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={toggleVoice}
                  className={`h-11 w-11 shrink-0 rounded-xl flex items-center justify-center border transition-all duration-200 ${
                    isListening
                      ? "border-red-500/50 bg-red-500/10 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.3)]"
                      : "border-white/10 text-muted-foreground hover:text-white hover:border-white/20 hover:bg-white/5"
                  }`}
                  data-testid="button-voice"
                >
                  {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
                </motion.button>

                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isListening ? "Listening..." : "Ask your AI tutor anything..."}
                    className="w-full bg-white/5 border-white/10 text-white placeholder:text-gray-500 h-11 rounded-xl pr-4 focus-visible:ring-1 focus-visible:ring-primary/50 focus-visible:border-primary/40 transition-all"
                    disabled={isStreaming}
                    data-testid="input-chat"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={!input.trim() || isStreaming}
                  className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center bg-gradient-to-br from-primary to-violet-500 text-white shadow-[0_0_16px_rgba(0,191,255,0.25)] hover:shadow-[0_0_24px_rgba(0,191,255,0.4)] disabled:opacity-40 disabled:shadow-none transition-all duration-200"
                  data-testid="button-send-chat"
                >
                  <Send className="h-4 w-4" />
                  <span className="sr-only">Send</span>
                </motion.button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
