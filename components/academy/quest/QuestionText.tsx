import { splitCodeQuestion } from "@/lib/academy-quest";

/**
 * Renders a quiz question so code reads as code: intro line, a code block, then the
 * actual question. Plain questions render as one block of text. Literal "\n" escapes
 * in course text become real line breaks.
 */
export function QuestionText({
  question,
  className = "",
  as: Tag = "span",
}: {
  question: string;
  className?: string;
  as?: "span" | "h3";
}) {
  const parts = splitCodeQuestion(question);
  if (!parts.code) return <Tag className={className}>{parts.lead}</Tag>;
  return (
    <span className="block">
      <Tag className={className}>{parts.lead}</Tag>
      <span className="my-3 block overflow-x-auto whitespace-pre rounded-xl border border-white/10 bg-[#100f0e] p-3 font-mono text-[13px] font-normal leading-6 text-[#e7e1d6]">
        {parts.code}
      </span>
      {parts.ask && <Tag className={`block ${className}`}>{parts.ask}</Tag>}
    </span>
  );
}
