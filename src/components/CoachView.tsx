import React, { useState, useRef, useEffect, useCallback, memo } from "react";
import { UserProfile, ChatMessage } from "../types";
import { Send, AlertCircle, MessageSquare } from "lucide-react";

interface CoachViewProps {
  userProfile: UserProfile;
}

const CoachView = memo(function CoachView({ userProfile }: CoachViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your sustainability coach. Tailored specifically for Indian lifestyles, I can help you understand your household consumption, discover practical ways to save both carbon and money, and establish healthy habits.\n\nTell me about your daily habits and I'll suggest practical ways to reduce your footprint and save money.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const suggestedPrompts = [
    { label: "Transport Carbon", text: "How can I reduce transport emissions?" },
    { label: "Solar Subsidies",  text: "Can solar panels save me money?" },
    { label: "Food Logistics",   text: "How much impact does food delivery have?" },
    { label: "Electricity Bills",text: "How can I lower my electricity bill?" },
  ];

  const sendMessage = useCallback(
    async (textToSend: string) => {
      if (!textToSend.trim() || isLoading) return;

      const userMsg: ChatMessage = {
        id: Math.random().toString(36).slice(2, 11),
        role: "user",
        content: textToSend,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputMessage("");
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, userMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            userProfile: {
              carbonFootprint: userProfile.carbonFootprint,
              transportMode:   userProfile.transportMode,
              transportDistance: userProfile.transportDistance,
              dietType:        userProfile.dietType,
              acUsage:         userProfile.acUsage,
              acHours:         userProfile.acHours,
              deliveryFreq:    userProfile.deliveryFreq,
              electricityBill: userProfile.electricityBill,
            },
          }),
        });

        if (!response.ok) throw new Error("Advisory gateway error.");

        const data = await response.json();
        const assistantMsg: ChatMessage = {
          id: Math.random().toString(36).slice(2, 11),
          role: "assistant",
          content: data.content || "I couldn't formulate advice. Please try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        const fallbackMsgs = [
          "For Indian urban centers, transitioning to hybrid or electric scooters and restricting room AC units to 6 hours daily can lower household bills by up to ₹1,400 monthly while reducing up to 45 kg of carbon emissions.",
          "Configure your AC to 24°C rather than 18°C. This micro habit reduces power load by 12% for each degree raised, saving hundreds of grid units across hot summers.",
          "Rooftop solar is extremely viable in India. Under the PM Surya Ghar programme, you can get a capital subsidy of up to ₹78,000 for a 3kW system.",
        ];
        const assistantMsg: ChatMessage = {
          id: Math.random().toString(36).slice(2, 11),
          role: "assistant",
          content: fallbackMsgs[Math.floor(Math.random() * fallbackMsgs.length)],
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, userProfile]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage(inputMessage);
      }
    },
    [sendMessage, inputMessage]
  );

  const handleReset = useCallback(() => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content:
          "History cleared! Ask me anything about your household energy, scooter vs metro swaps, organic diets, or rooftop solar.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  }, []);

  return (
    <div id="coach-view-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4 max-w-6xl mx-auto items-start text-left">

      <h1 className="sr-only">AI Green Coach — Personalised Sustainability Advisor</h1>

      {/* LEFT: sidebar */}
      <aside id="coach-left-sidebar" aria-label="Coach information and suggested questions" className="lg:col-span-4 space-y-6">

        <div className="glass-premium p-6 rounded-3xl border border-white/5 space-y-3">
          <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold block">Current coach sync</span>
          <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
            <div className="w-8 h-8 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-xs" aria-hidden="true">🌱</div>
            <div className="space-y-0.5">
              <span className="text-xs text-white font-bold block">{(userProfile.carbonFootprint / 1000).toFixed(2)} MT Baseline</span>
              <span className="text-[10px] text-gray-400 block">{userProfile.transportMode} Travel • {userProfile.dietType}</span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
            Your coach references your active lifestyle choices to provide hyper-practical tips that optimise both savings and carbon footprint.
          </p>
        </div>

        <div className="glass-premium p-6 rounded-3xl border border-white/5 space-y-4">
          <span className="text-xs font-mono tracking-widest text-brand-teal uppercase font-bold block">Suggested Questions</span>
          <div className="grid grid-cols-1 gap-2.5" role="list">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt.label}
                role="listitem"
                onClick={() => sendMessage(prompt.text)}
                disabled={isLoading}
                aria-label={`Ask: ${prompt.text}`}
                className="w-full text-left p-3.5 rounded-xl border border-white/5 hover:border-brand-green/35 hover:bg-brand-green/5 text-xs text-gray-200 hover:text-white transition-all cursor-pointer font-sans leading-relaxed group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-2 font-heading font-extrabold text-sm mb-1 text-white group-hover:text-brand-green transition-colors">
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  {prompt.label}
                </div>
                <span className="text-[11px] text-gray-400 font-medium group-hover:text-gray-300 block">{prompt.text}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* RIGHT: chat */}
      <section id="coach-right-chat" aria-label="Chat with your sustainability coach" className="lg:col-span-8">
        <div className="glass-premium rounded-3xl flex flex-col h-[600px] border border-white/10 shadow-2xl relative overflow-hidden">

          {/* Header */}
          <div className="p-4 md:px-6 border-b border-white/5 bg-brand-card/30 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-brand-green animate-pulse" aria-hidden="true" />
              <div className="space-y-0.5 text-left">
                <h2 className="text-sm font-heading font-extrabold text-white">Sustainability Coach</h2>
                <span className="text-[10px] text-brand-teal font-mono uppercase font-semibold">Ready to advise</span>
              </div>
            </div>
            <button
              onClick={handleReset}
              aria-label="Clear conversation history and start fresh"
              className="py-1.5 px-3 border border-white/10 rounded-lg text-[10px] font-mono text-gray-400 hover:text-white font-semibold cursor-pointer active:scale-95 transition-all"
            >
              Reset Conversation
            </button>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-6 space-y-4 font-sans text-sm"
            role="log"
            aria-label="Conversation messages"
            aria-live="polite"
            aria-atomic="false"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs ${
                    m.role === "user"
                      ? "bg-brand-teal text-brand-bg"
                      : "bg-brand-green/10 text-brand-green border border-brand-green/20"
                  }`}
                  aria-label={m.role === "user" ? "You" : "Coach"}
                >
                  <span aria-hidden="true">{m.role === "user" ? "U" : "C"}</span>
                </div>

                <div
                  className={`p-4 rounded-2xl leading-relaxed text-gray-200 text-left ${
                    m.role === "user"
                      ? "bg-brand-teal/10 border border-brand-teal/15 text-gray-100 rounded-tr-none"
                      : "bg-white/5 border border-white/5 rounded-tl-none"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm break-words leading-relaxed">
                    {m.content.split("\n").map((line, lineI) => {
                      if (line.startsWith("*") || line.startsWith("-")) {
                        return (
                          <span key={lineI} className="block pl-4 relative my-1">
                            <span className="absolute left-1 text-brand-green" aria-hidden="true">•</span>
                            {line.substring(1).trim()}
                          </span>
                        );
                      }
                      return (
                        <span key={lineI} className="block my-1 leading-relaxed">
                          {line.split("**").map((piece, pieceI) =>
                            pieceI % 2 !== 0
                              ? <strong key={pieceI} className="text-brand-green font-semibold font-heading">{piece}</strong>
                              : piece
                          )}
                        </span>
                      );
                    })}
                  </p>
                  <span className="block text-[9px] text-gray-500 text-right mt-2 font-mono">{m.timestamp}</span>
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div
                className="flex gap-3 max-w-[85%] mr-auto items-center"
                role="status"
                aria-label="Coach is typing a response"
              >
                <div className="w-9 h-9 rounded-full bg-brand-green/10 text-brand-green border border-brand-green/20 flex items-center justify-center font-bold text-xs" aria-hidden="true">C</div>
                <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-4 py-3 flex gap-1.5 items-center">
                  <div className="w-1.5 h-1.5 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-1.5 h-1.5 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-1.5 h-1.5 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            {errorMessage && (
              <div role="alert" className="p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-xs text-red-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="p-3 border-t border-white/5 bg-brand-card/30 flex gap-2.5">
            <label htmlFor="coach-input" className="sr-only">Type your message to the sustainability coach</label>
            <input
              id="coach-input"
              type="text"
              disabled={isLoading}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about lowering electricity use, eco habits, solar panels..."
              aria-label="Type your message to the sustainability coach"
              className="flex-1 bg-brand-bg border border-white/10 hover:border-white/20 focus:border-brand-green/45 focus:outline-none rounded-xl px-4 py-3 text-xs text-white placeholder:text-gray-500"
            />
            <button
              onClick={() => sendMessage(inputMessage)}
              disabled={isLoading || !inputMessage.trim()}
              aria-label="Send message to coach"
              className="py-3 px-6 rounded-xl bg-brand-green text-brand-bg flex items-center justify-center font-semibold text-xs hover:opacity-90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md shadow-brand-green/15"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="ml-1.5">Ask</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
});

export default CoachView;
