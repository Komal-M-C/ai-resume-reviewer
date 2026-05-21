"use client";

type SkillsCardProps = {
  skills: string[];
};

export default function SkillsCard({ skills }: SkillsCardProps) {
  return (
    <section className="card skillsCard">
      <div className="cardHead">
        <h2>Skills Detected</h2>
      </div>

      {skills.length > 0 ? (
        <div className="skillsWrap">
          {skills.map((skill) => (
            <span key={skill} className="skillTag">
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="mutedText">No skills could be confidently extracted from the analysis.</p>
      )}
    </section>
  );
}