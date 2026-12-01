export default function StatusBadge({ done }: { done: boolean }) {
  return (
    <span
      className={`text-xs px-2.5 py-1 rounded-full ${
        done ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
      }`}
    >
      {done ? "הושלם" : "ממתין"}
    </span>
  );
}
