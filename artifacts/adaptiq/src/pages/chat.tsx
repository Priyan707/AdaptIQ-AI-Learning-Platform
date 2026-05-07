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
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BrainCircuit,
  Send,
  User,
  Plus,
  Trash2,
  Mic,
  MicOff,
  Copy,
  Check,
  MessageSquare,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const conversations = useListGeminiConversations();
  const createConv = useCreateGeminiConversation();
  const deleteConv = useDeleteGeminiConversation();

  const messages = useListGeminiMessages(activeConvId!, {
    query: {
      enabled: !!activeConvId,
      queryKey: getListGeminiMessagesQueryKey(activeConvId!),
    },
  });

  // Sync remote messages into local state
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
        toast({
          title: "No conversation selected",
          description: "Create a new conversation first.",
          variant: "destructive",
        });
        return;
      }

      setInput("");
      setLocalMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "user", content },
      ]);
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

        if (!response.ok || !response.body) {
          throw new Error("Stream failed");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                accumulated += data.content;
                setStreamingContent(accumulated);
              }
              if (data.done || data.error) {
                if (data.error) throw new Error(data.error);
                setLocalMessages((prev) => [
                  ...prev,
                  {
                    id: Date.now().toString(),
                    role: "assistant",
                    content: accumulated,
                  },
                ]);
                setStreamingContent("");
                queryClient.invalidateQueries({
                  queryKey: getListGeminiMessagesQueryKey(activeConvId),
                });
              }
            } catch {
              // skip malformed lines
            }
          }
        }
      } catch (err) {
        toast({
          title: "AI Tutor error",
          description: err instanceof Error ? err.message : "Something went wrong",
          variant: "destructive",
        });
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
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SpeechRecognition = (window as Window & { SpeechRecognition?: typeof window.SpeechRecognition; webkitSpeechRecognition?: typeof window.SpeechRecognition }).SpeechRecognition || (window as Window & { webkitSpeechRecognition?: typeof window.SpeechRecognition }).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const displayMessages = localMessages;
  const showStreaming = isStreaming && streamingContent;

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4 max-w-7xl mx-auto w-full">
      {/* Sidebar — conversation list */}
      <div className="w-64 shrink-0 flex flex-col gap-2">
        <Button
          onClick={handleNewConversation}
          disabled={createConv.isPending}
          className="w-full gap-2"
          data-testid="button-new-conversation"
        >
          <Plus className="h-4 w-4" />
          New Session
        </Button>

        <Card className="flex-1 bg-card/40 border-white/10 backdrop-blur-md overflow-hidden">
          <ScrollArea className="h-full p-2">
            {conversations.isLoading && (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-lg bg-white/5" />
                ))}
              </div>
            )}
            {!conversations.isLoading && (!conversations.data || conversations.data.length === 0) && (
              <div className="text-center text-muted-foreground text-sm py-8 px-2">
                No sessions yet. Create one to start.
              </div>
            )}
            <div className="space-y-1">
              {conversations.data?.map((conv) => (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition-colors ${
                    activeConvId === conv.id
                      ? "bg-primary/20 border border-primary/30 text-white"
                      : "hover:bg-white/5 text-muted-foreground hover:text-white"
                  }`}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setStreamingContent("");
                  }}
                  data-testid={`conv-item-${conv.id}`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-sm truncate">{conv.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                    data-testid={`button-delete-conv-${conv.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-4">
          <h1 className="text-3xl font-bold tracking-tight text-white">AI Tutor</h1>
          <p className="text-muted-foreground mt-1">
            Powered by Gemini — your personal adaptive learning assistant.
          </p>
        </div>

        <Card className="flex-1 flex flex-col bg-card/40 border-white/10 backdrop-blur-md overflow-hidden">
          {!activeConvId ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <BrainCircuit className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold text-white mb-2">Start a Session</h2>
                <p className="text-muted-foreground text-sm max-w-xs">
                  Create a new session to chat with your AI tutor. Each session remembers your conversation.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-md">
                {SUGGESTED_PROMPTS.slice(0, 4).map((prompt) => (
                  <button
                    key={prompt}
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
                    className="text-left px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-muted-foreground hover:text-white hover:border-primary/40 hover:bg-primary/10 transition-all"
                    data-testid={`suggested-prompt-${prompt.slice(0, 10)}`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.isLoading && (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-16 w-3/4 rounded-2xl bg-white/5" />
                    ))}
                  </div>
                )}
                {displayMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 group ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    data-testid={`message-${msg.id}`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30 text-primary mt-1">
                        <BrainCircuit className="h-4 w-4" />
                      </div>
                    )}
                    <div className="flex flex-col gap-1 max-w-[75%]">
                      <div
                        className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : "bg-white/5 border border-white/10 text-gray-200 rounded-tl-sm"
                        }`}
                      >
                        {msg.content}
                      </div>
                      {msg.role === "assistant" && (
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="self-start flex items-center gap-1 text-xs text-muted-foreground hover:text-white opacity-0 group-hover:opacity-100 transition-opacity px-1"
                          data-testid={`button-copy-${msg.id}`}
                        >
                          {copiedId === msg.id ? (
                            <><Check className="h-3 w-3" /> Copied</>
                          ) : (
                            <><Copy className="h-3 w-3" /> Copy</>
                          )}
                        </button>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-white/10 text-muted-foreground mt-1">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}

                {/* Streaming response */}
                {showStreaming && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30 text-primary mt-1">
                      <BrainCircuit className="h-4 w-4" />
                    </div>
                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/5 border border-white/10 text-gray-200 text-sm leading-relaxed max-w-[75%] whitespace-pre-wrap">
                      {streamingContent}
                      <span className="inline-block w-1.5 h-4 bg-primary/70 ml-0.5 animate-pulse rounded-sm" />
                    </div>
                  </div>
                )}

                {/* Thinking indicator */}
                {isStreaming && !streamingContent && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30 text-primary mt-1">
                      <BrainCircuit className="h-4 w-4" />
                    </div>
                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/5 border border-white/10 text-gray-400 text-sm flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.15s]" />
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.3s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Suggested prompts bar */}
              {displayMessages.length === 0 && !isStreaming && (
                <div className="px-4 pb-2 flex gap-2 flex-wrap">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      onClick={() => handleSend(p)}
                      className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground hover:text-white hover:border-primary/40 transition-all"
                      data-testid={`prompt-chip-${p.slice(0, 10)}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="p-4 border-t border-white/10 bg-black/20">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex gap-2"
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={toggleVoice}
                    className={`h-12 w-12 shrink-0 border ${
                      isListening
                        ? "border-red-500/50 bg-red-500/10 text-red-400"
                        : "border-white/10 text-muted-foreground hover:text-white"
                    }`}
                    data-testid="button-voice"
                  >
                    {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </Button>
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isListening ? "Listening..." : "Ask your AI tutor anything..."}
                    className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-primary h-12"
                    disabled={isStreaming}
                    data-testid="input-chat"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-12 w-12 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={!input.trim() || isStreaming}
                    data-testid="button-send-chat"
                  >
                    <Send className="h-5 w-5" />
                    <span className="sr-only">Send</span>
                  </Button>
                </form>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
