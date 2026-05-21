import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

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

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in environment variables." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const message = body?.message as string;
    const messages = (body?.messages || []) as ChatMessage[];
    const result = (body?.result || null) as ReviewResult | null;
    const jobDescription = (body?.jobDescription || "") as string;
    const fileName = (body?.fileName || "") as string;

    if (!message?.trim()) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const historyText = messages
      .slice(-8)
      .map((item) => `${item.role === "user" ? "User" : "Assistant"}: ${item.content}`)
      .join("\n");

    const prompt = `
You are a resume assistant chatbot inside a resume analysis application.

Your task:
- Answer the user's question using the uploaded resume review data as the primary context.
- If a job description is provided, use it as additional context.
- Do not invent facts not present in the provided context.
- If the answer is not available from the context, say that clearly and suggest what the user can upload or ask next.
- Keep answers concise, clear, and practical.
- Do not return markdown code blocks.

Resume file name:
${fileName || "Not provided"}

Job description:
${jobDescription?.trim() ? jobDescription : "No job description provided."}

Resume review result:
${result ? JSON.stringify(result, null, 2) : "No resume analysis available yet."}

Recent conversation:
${historyText || "No previous messages."}

Current user question:
${message}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    const reply = response.text?.trim();

    if (!reply) {
      throw new Error("Empty response from model.");
    }

    return NextResponse.json({ reply });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process chat request.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}