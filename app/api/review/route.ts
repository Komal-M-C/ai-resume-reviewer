import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

function toBase64(buffer: ArrayBuffer) {
  return Buffer.from(buffer).toString("base64");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableGeminiError(error: unknown) {
  const message =
    error instanceof Error ? error.message : JSON.stringify(error);

  return (
    message.includes('"code":503') ||
    message.includes("503") ||
    message.includes("UNAVAILABLE") ||
    message.includes("high demand") ||
    message.includes("overloaded")
  );
}

async function generateWithRetry(params: {
  mimeType: string;
  base64Data: string;
  prompt: string;
}) {
  const delays = [1000, 2000, 4000];

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        config: {
          responseMimeType: "application/json",
        },
        contents: [
          {
            role: "user",
            parts: [
              { text: params.prompt },
              {
                inlineData: {
                  mimeType: params.mimeType,
                  data: params.base64Data,
                },
              },
            ],
          },
        ],
      });

      const text = response.text?.trim();

      if (!text) {
        throw new Error("Gemini returned empty JSON.");
      }

      return text;
    } catch (error) {
      const isLastAttempt = attempt === delays.length;

      if (!isRetryableGeminiError(error) || isLastAttempt) {
        throw error;
      }

      await sleep(delays[attempt]);
    }
  }

  throw new Error("Failed after retries.");
}

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in environment variables." },
        { status: 500 }
      );
    }

const formData = await req.formData();
const file = formData.get("resume");
const jobDescriptionValue = formData.get("jobDescription");
const jobDescription =
  typeof jobDescriptionValue === "string" ? jobDescriptionValue.trim() : "";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Resume file is required." },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    const mimeType = file.type || "application/pdf";

    if (!fileName.endsWith(".pdf")) {
    return NextResponse.json(
        { error: "Please upload a PDF resume only." },
        { status: 400 }
    );
    }

    const bytes = await file.arrayBuffer();
    const base64Data = toBase64(bytes);

const prompt = jobDescription
  ? `
Analyze the uploaded resume against the provided Job Description.

Job Description:
${jobDescription}

Return VALID JSON ONLY.
Do not return markdown.
Do not wrap JSON in backticks.

Evaluation Instructions:

- Evaluate using BOTH resume and job description.
- overallScore must represent how suitable the resume is for THIS job.
- Determine scoring dynamically.
- Consider factors naturally including:
  skills alignment,
  experience relevance,
  projects,
  ATS keyword coverage,
  recruiter expectations,
  resume clarity.

Do NOT score based on:
- font
- colors
- template
- visual styling

Rules:

- overallScore → integer (0–100)
- hiringDecision → one of:
  Strong Reject
  Reject
  Maybe
  Shortlist
  Strong Shortlist

- resumeSkills:
  include ONLY skills explicitly present.

- atsCompatibility:
  explain ATS/job fit observations.

- strengths:
  short bullet points , each sentence with a maximum of 6-8 words.

- missingSkills:
  compare only against JD.

- improvements:
  actionable improvements in short bullet points , each sentence with a maximum of 6-8 words.

- resumeRewriteSuggestions:
  detailed explanation.

- projectSuggestions:
  suggest projects that improve fit.

- careerAdvice:
  detailed next steps.

Return EXACT JSON:

{
  "overallScore":0,
  "hiringDecision":"Maybe",
  "resumeSkills":[],
  "atsCompatibility":[],
  "strengths":[],
  "missingSkills":[],
  "improvements":[],
  "resumeRewriteSuggestions":"",
  "projectSuggestions":"",
  "careerAdvice":""
}
`
: `
Analyze ONLY the uploaded resume.

Return VALID JSON ONLY.
Do not return markdown.
Do not wrap JSON in backticks.

Evaluation Instructions:

- overallScore must represent overall resume quality.
- Determine score dynamically.
- Consider:
  experience,
  projects,
  technical depth,
  clarity,
  ATS readiness,
  recruiter impression.

Do NOT score based on:
- font
- colors
- visual design

Rules:

- overallScore → integer (0–100)

- hiringDecision → one of:
  Strong Reject
  Reject
  Maybe
  Shortlist
  Strong Shortlist

- resumeSkills:
  only visible skills.

- atsCompatibility:
  ATS observations.

- strengths:
  concise bullets , each sentence with a maximum of 6-8 words.

- missingSkills:
  only actual gaps , each sentence with a maximum of 6-8 words.

- improvements:
  actionable suggestions in short bullet points , each sentence with a maximum of 6-8 words.

- resumeRewriteSuggestions:
  detailed rewrite advice.

- projectSuggestions:
  personalized project ideas.

- careerAdvice:
  detailed roadmap.

Return EXACT JSON:

{
  "overallScore":0,
  "hiringDecision":"Maybe",
  "resumeSkills":[],
  "atsCompatibility":[],
  "strengths":[],
  "missingSkills":[],
  "improvements":[],
  "resumeRewriteSuggestions":"",
  "projectSuggestions":"",
  "careerAdvice":""
}
`;

    const raw = await generateWithRetry({
      mimeType,
      base64Data,
      prompt,
    });

    const parsed = JSON.parse(raw);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Review API error:", error);

    const message =
      error instanceof Error ? error.message : JSON.stringify(error);

    return NextResponse.json(
      { error: message || "Failed to analyze resume." },
      { status: 500 }
    );
  }
}