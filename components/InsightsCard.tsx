"use client";

type InsightsCardProps = {
  title: string;

  items: string[] | string;

  variant?:
    | "success"
    | "warning"
    | "primary"
    | "neutral"
    | "danger";
};

export default function InsightsCard({
  title,
  items,
  variant = "neutral",
}: InsightsCardProps) {
  const isArray =
    Array.isArray(items);

  const hasData =
    isArray
      ? items.length > 0
      : Boolean(
          items?.trim()
        );

  return (
    <section
      className={`card insightCard ${variant}`}
    >
      <div className="cardHead">
        <h2>{title}</h2>
      </div>

      {!hasData ? (
        <p className="mutedText">
          No data returned for this section.
        </p>
      ) : isArray ? (
        <ul className="insightList">
          {items.map(
            (
              item,
              index
            ) => (
              <li
                key={`${title}-${index}`}
              >
                {item}
              </li>
            )
          )}
        </ul>
      ) : (
        <div className="insightText">
          {items}
        </div>
      )}
    </section>
  );
}