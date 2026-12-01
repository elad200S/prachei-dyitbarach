"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface UserRow {
  id: number;
  email: string;
  role: "admin" | "owner";
}

const ROLE_LABEL = { admin: "מנהל", owner: "בעל האתר" } as const;

export default function UserManager({ users, currentEmail }: { users: UserRow[]; currentEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "owner">("owner");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "שגיאה ביצירת המשתמש");
      return;
    }
    setEmail("");
    setPassword("");
    router.refresh();
  };

  const removeUser = async (user: UserRow) => {
    if (!confirm(`למחוק את ${user.email}?`)) return;
    const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "שגיאה במחיקה");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-10">
      <div className="border border-black/10">
        {users.length === 0 && <p className="text-sm text-ink/60 p-4">עדיין אין משתמשים אישיים. הכניסה הנוכחית היא בסיסמה המשותפת.</p>}
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between px-3 py-2.5 border-t first:border-t-0 border-black/10 text-sm">
            <span className="text-ink" dir="ltr">{u.email}</span>
            <span className="flex items-center gap-4">
              <span className="text-ink/60">{ROLE_LABEL[u.role]}</span>
              {u.email !== currentEmail && (
                <button onClick={() => removeUser(u)} className="text-xs text-red-600 hover:underline">
                  מחיקה
                </button>
              )}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={addUser} className="space-y-3 max-w-sm">
        <h2 className="font-serif text-xl text-ink">הוספת משתמש</h2>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="אימייל"
          dir="ltr"
          className="input"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="סיסמה (לפחות 8 תווים)"
          className="input"
        />
        <select value={role} onChange={(e) => setRole(e.target.value as "admin" | "owner")} className="input">
          <option value="owner">בעל האתר (הזמנות, מוצרים, עגלות, תנועה)</option>
          <option value="admin">מנהל (הכול, כולל ניהול משתמשים)</option>
        </select>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="bg-ink text-paper text-xs tracked-xs uppercase px-6 py-3 hover:bg-ink/85 transition-colors disabled:opacity-50"
        >
          {busy ? "שומר..." : "הוספה"}
        </button>
      </form>
    </div>
  );
}
