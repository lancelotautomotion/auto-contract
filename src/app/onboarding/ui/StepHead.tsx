export default function StepHead({ title, sub }: { title: string; sub?: React.ReactNode }) {
  return (
    <div className="ob-head">
      <h2 className="ob-title">{title}</h2>
      {sub && <p className="ob-sub">{sub}</p>}
    </div>
  );
}
