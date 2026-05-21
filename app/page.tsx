"use client";

import { useState } from "react";
import Header from "../components/Header";
import UploadCard from "../components/UploadCard";
import ScoreCard from "../components/ScoreCard";
import SkillsCard from "../components/SkillsCard";
import InsightsCard from "../components/InsightsCard";
import "../styles/dashboard.css";
import ChatBot from "@/components/ChatBot";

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

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const[jobDescription,setJobDescription]=useState("")
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState("");

async function analyze() {
  if (!file) return;

  setLoading(true);
  setError("");
  setResult(null);

  try {
    const formData = new FormData();
    formData.append("resume", file);

    if (jobDescription.trim()) {
      formData.append("jobDescription", jobDescription.trim());
    }

    const response = await fetch("/api/review", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Failed to analyze resume");
    }

    setResult(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Something went wrong";
    setError(message);
  } finally {
    setLoading(false);
  }
}  

  return (
    <main className="page">
      <div className="container">
        <Header />
        <ChatBot
          result={result}
          jobDescription={jobDescription}
          fileName={file?.name}
        />

        <UploadCard
          file={file}
          setFile={setFile}
          analyze={analyze}
          loading={loading}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
        />

        {error ? <p className="errorBox">{error}</p> : null}

        {result ? (
          <>
            <div className="grid top mt-6">
              <ScoreCard
                score={result.overallScore}
                hiringDecision={result.hiringDecision}
                atsCompatibility={result.atsCompatibility}
              />
              <SkillsCard skills={result.resumeSkills} />
            </div>

            <div className="grid bottom mt-6">
              <InsightsCard
                title="Strengths"
                items={result.strengths}
                variant="success"
              />
              <InsightsCard
                title="Improvements"
                items={result.improvements}
                variant="warning"
              />
              <InsightsCard
                title="Missing Skills"
                items={result.missingSkills}
                variant="danger"
              />
            </div>

            <div className="grid-2">
              <InsightsCard
                title="Rewrite Suggestions"
                items={result.resumeRewriteSuggestions}
                variant="primary"
              />
              <InsightsCard
                title="Project Suggestions"
                items={result.projectSuggestions}
                variant="warning"
              />
              <InsightsCard
                title="Career Advice"
                items={result.careerAdvice}
                variant="neutral"
              />
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}