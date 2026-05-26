"use client";

import { useState, useEffect } from "react";

interface HealthEntry {
  id: string;
  date: string;
  revenue: number | "";
  runway: number | "";
  leads: number | "";
  hoursWorked: number | "";
  notes: string;
}

const STORAGE_KEY = "pivotlog_health_entries";

function getStatus(value: number | "", type: "revenue" | "runway" | "leads" | "hoursWorked"): "green" | "yellow" | "red" | "gray" {
  if (value === "" || value === null || value === undefined) return "gray";
  const v = Number(value);
  switch (type) {
    case "revenue":
      if (v >= 5000) return "green";
      if (v >= 1000) return "yellow";
      return "red";
    case "runway":
      if (v >= 6) return "green";
      if (v >= 3) return "yellow";
      return "red";
    case "leads":
      if (v >= 10) return "green";
      if (v >= 3) return "yellow";
      return "red";
    case "hoursWorked":
      if (v <= 50) return "green";
      if (v <= 65) return "yellow";
      return "red";
    default:
      return "gray";
  }
}

const statusColors = {
  green: "bg-emerald-500",
  yellow: "bg-amber-400",
  red: "bg-red-500",
  gray: "bg-gray-600",
};

const statusRingColors = {
  green: "ring-emerald-500/30",
  yellow: "ring-amber-400/30",
  red: "ring-red-500/30",
  gray: "ring-gray-600/30",
};

function TrafficLight({ status }: { status: "green" | "yellow" | "red" | "gray" }) {
  return (
    <span
      className={`inline-block w-3 h-3 rounded-full ring-4 ${statusColors[status]} ${statusRingColors[status]}`}
    />
  );
}

export default function HealthSnapshot() {
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<HealthEntry, "id" | "date">>({ 
    revenue: "", runway: "", leads: "", hoursWorked: "", notes: "" 
  });
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setEntries(JSON.parse(stored));
    } catch {}
  }, []);

  function save(updated: HealthEntry[]) {
    setEntries(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editId) {
      const updated = entries.map((en) =>
        en.id === editId ? { ...en, ...form } : en
      );
      save(updated);
      setEditId(null);
    } else {
      const newEntry: HealthEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        ...form,
      };
      save([newEntry, ...entries]);
    }
    setForm({ revenue: "", runway: "", leads: "", hoursWorked: "", notes: "" });
    setShowForm(false);
  }

  function handleEdit(entry: HealthEntry) {
    setForm({ revenue: entry.revenue, runway: entry.runway, leads: entry.leads, hoursWorked: entry.hoursWorked, notes: entry.notes });
    setEditId(entry.id);
    setShowForm(true);
  }

  function handleDelete(id: string) {
    save(entries.filter((e) => e.id !== id));
  }

  function handleCancel() {
    setShowForm(false);
    setEditId(null);
    setForm({ revenue: "", runway: "", leads: "", hoursWorked: "", notes: "" });
  }

  const fields = [
    { key: "revenue" as const, label: "Monthly Revenue", prefix: "$", suffix: "", placeholder: "e.g. 2500", hint: "🟢 $5k+ · 🟡 $1k–5k · 🔴 <$1k" },
    { key: "runway" as const, label: "Runway", prefix: "", suffix: "months", placeholder: "e.g. 4", hint: "🟢 6m+ · 🟡 3–6m · 🔴 <3m" },
    { key: "leads" as const, label: "New Leads", prefix: "", suffix: "/ month", placeholder: "e.g. 8", hint: "🟢 10+ · 🟡 3–9 · 🔴 <3" },
    { key: "hoursWorked" as const, label: "Hours Worked", prefix: "", suffix: "hrs / week", placeholder: "e.g. 55", hint: "🟢 ≤50 · 🟡 51–65 · 🔴 >65" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Business Health Snapshot</h2>
          <p className="text-sm text-gray-400 mt-0.5">Log your monthly metrics and watch the trend.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Log Month
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-300">{editId ? "Edit Entry" : "New Monthly Entry"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  {f.label}
                  <span className="ml-2 text-gray-600 font-normal">{f.hint}</span>
                </label>
                <div className="flex items-center gap-2">
                  {f.prefix && <span className="text-gray-500 text-sm">{f.prefix}</span>}
                  <input
                    type="number"
                    min="0"
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value === "" ? "" : Number(e.target.value) })}
                    placeholder={f.placeholder}
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  {f.suffix && <span className="text-gray-500 text-xs whitespace-nowrap">{f.suffix}</span>}
                </div>
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any context, wins, or concerns this month..."
              rows={2}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {editId ? "Save Changes" : "Save Entry"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Entries */}
      {entries.length === 0 && !showForm && (
        <div className="text-center py-16 text-gray-600">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-sm">No entries yet. Log your first month to start tracking.</p>
        </div>
      )}

      {entries.length > 0 && (
        <div className="space-y-3">
          {entries.map((entry, idx) => {
            const statuses = {
              revenue: getStatus(entry.revenue, "revenue"),
              runway: getStatus(entry.runway, "runway"),
              leads: getStatus(entry.leads, "leads"),
              hoursWorked: getStatus(entry.hoursWorked, "hoursWorked"),
            };
            const greenCount = Object.values(statuses).filter(s => s === "green").length;
            const redCount = Object.values(statuses).filter(s => s === "red").length;
            let overallBorder = "border-gray-700";
            if (redCount >= 2) overallBorder = "border-red-800";
            else if (greenCount >= 3) overallBorder = "border-emerald-800";

            return (
              <div
                key={entry.id}
                className={`bg-gray-900 border ${overallBorder} rounded-xl p-4 transition-all`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs font-medium text-gray-400">
                        {new Date(entry.date).toLocaleDateString("en-US", { month: "long", year: "numeric", day: "numeric" })}
                      </span>
                      {idx === 0 && (
                        <span className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded-full">Latest</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {fields.map((f) => (
                        <div key={f.key} className="bg-gray-800/60 rounded-lg px-3 py-2">
                          <div className="flex items-center gap-1.5 mb-1">
                            <TrafficLight status={statuses[f.key]} />
                            <span className="text-xs text-gray-500">{f.label}</span>
                          </div>
                          <div className="text-sm font-semibold text-white">
                            {entry[f.key] === "" || entry[f.key] === null ? "—" : `${f.prefix}${entry[f.key]}${f.suffix ? " " + f.suffix : ""}`}
                          </div>
                        </div>
                      ))}
                    </div>
                    {entry.notes && (
                      <p className="mt-3 text-xs text-gray-400 italic border-l-2 border-gray-700 pl-3">{entry.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleEdit(entry)}
                      className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="text-xs text-gray-600 hover:text-red-400 transition-colors px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
