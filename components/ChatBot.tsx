"use client";

import { useState } from "react";
import { MessageSquareText, Send, Sparkles, X } from "lucide-react";

type ReviewResult = {
  overallScore: number;
  hiringDecision: string;
  resumeSkills: string[];
  atsCompatibility: string[];
  strengths: string[];
  missingSkills: string[];
  improvements: string[];
  resumeRewriteSuggestions: string[];
  projectSuggestions: string[];
  careerAdvice: string[];
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatBotProps = {
  result: ReviewResult | null;
  jobDescription: string;
  fileName?: string;
};

export default function ChatBot({
  result,
  jobDescription,
  fileName,
}: ChatBotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I’m your Resume Assistant. Ask anything about your uploaded resume and job description.",
    },
  ]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/review/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          messages: nextMessages,
          result,
          jobDescription,
          fileName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to get chat response");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Sorry, ${message}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          className="chatFab"
          onClick={() => setOpen(true)}
          aria-label="Open resume assistant chat"
        >
          <MessageSquareText size={22} />
        </button>
      )}

      {open && (
        <section className="chatPanel">
          <div className="chatHeader">
            <div className="chatTitleWrap">
              <div className="chatIcon">
                <Sparkles size={16} />
              </div>
              <div>
                <h3>Resume Assistant</h3>
                <p>Ask in the context of resume and JD</p>
              </div>
            </div>

            <button
              type="button"
              className="chatCloseBtn"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          <div className="chatBody">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`chatMessage ${message.role}`}
              >
                {message.content}
              </div>
            ))}

            {loading && (
              <div className="chatMessage assistant">Thinking...</div>
            )}
          </div>

          <div className="chatInputRow">
            <input
              type="text"
              value={input}
              placeholder="Ask about your resume or JD..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />
            <button type="button" onClick={sendMessage} disabled={loading}>
              <Send size={16} />
            </button>
          </div>
        </section>
      )}
    </>
  );
}