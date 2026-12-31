const kindStyles = {
  warning: { border: "border-l-state-spoiling", dot: "text-state-spoiling" },
  info: { border: "border-l-brand-teal", dot: "text-brand-teal" },
  push: { border: "border-l-brand-violet", dot: "text-brand-violet" },
};

export default function AlertBox({ alert, kind = "warning" }) {
  const styles = kindStyles[kind] || kindStyles.warning;

  return (
    <div className={`glass-panel flex items-start gap-3 rounded-2xl border-l-4 ${styles.border} p-4 text-sm text-primary`}>
      <span className={`mt-0.5 ${styles.dot}`}>●</span>
      <span>{alert}</span>
    </div>
  );
}
