"use client";

type ScoreCardProps = {
  score: number | null;
  hiringDecision: string;
  atsCompatibility: string[];
};

export default function ScoreCard({
  score,
  hiringDecision,
  atsCompatibility,
}: ScoreCardProps) {
  const safeScore = score ?? 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <section className="card scoreCard">
      <div className="cardHead">
        <h2>ATS Score</h2>
      </div>

      <div className="scoreLayout">
        <div className="progressWrap">
          <svg className="progressRing" width="160" height="160" viewBox="0 0 140 140">
            <circle className="ringBg" cx="70" cy="70" r={radius} />
            <circle
              className="ringValue"
              cx="70"
              cy="70"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>

          <div className="scoreCenter">
            <strong>{score ?? "--"}</strong>
            <span>/100</span>
          </div>
        </div>

        <div className="scoreInfo">
          <div className="decisionPill">{hiringDecision}</div>
          <ul className="miniList">
            {atsCompatibility.slice(0, 4).map((item, index) => (
              <li key={`${item}-${index}`}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}