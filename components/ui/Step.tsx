type StepProps = {
  number: string;
  title: string;
  lines: [string, string];
};

export default function Step({ number, title, lines }: StepProps) {
  return (
    <li className="border-t border-border pt-6">
      <p className="font-mono text-label uppercase text-accent-text">{number}</p>
      <h3 className="mt-4 font-display text-h3 font-semibold tracking-display text-fg">{title}</h3>
      <p className="mt-3 text-body text-muted">
        {lines[0]}
        <br />
        {lines[1]}
      </p>
    </li>
  );
}
