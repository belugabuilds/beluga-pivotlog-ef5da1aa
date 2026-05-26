"use client";

import { useState, useEffect } from "react";

interface JournalEntry {
  id: string;
  date: string;
  prompt: string;
  content: string;
  customPrompt: boolean;
}

const STORAGE_KEY = "pivotlog_journal_entries";

const PROMPTS = [
  "What would you tell a close friend who was in your exact situation right now?",
  "What does staying 6 more months cost you — emotionally, financially, and physically?",
  "What would have to be true for this to work? Is that realistic?",
  "What are you most afraid to admit about the business right now?",
  "What evidence do you have that this is working? What evidence suggests it isn't?",
  "If you walked away today, what would you regret most? What would you feel relieved about?",
  "What advice are you ignoring, and why?",
  "When did you last feel genuinely energized by this work? What changed?",
  "What would a rational outside observer say about your situation?",
  "What does 'success' actually look like for you now vs. when you started?",
  "What are you optimizing for right now — survival, growth, or something else?",
  "What one thing, if it changed tomorrow, would make you want to keep going?",
];

export default function DecisionJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState(PROMPTS[0]);
  const [customPrompt, setCustomPrompt] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [content, setContent] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setEntries(JSON.parse(stored));
    } catch {}
  }, []);

  function save(updated: JournalEntry[]) {
    setEntries(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const prompt = useCustom ? customPrompt : selectedPrompt;
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      prompt,
      content: content.trim(),
      customPrompt: useCustom,
    };
    save([newEntry, ...entries]);
    setContent("");
    setCustomPrompt("");
    setShowForm(false);
    setExpandedId(newEntry.id);
  }

  function handleDelete(id: string) {
    save(entries.filter((e) => e.id !== id));
    if (expandedId === id) setExpandedId(null);
  }

  function randomPrompt() {
    const current = selectedPrompt;
    const others = PROMPTS.filter((p) => p !== current);
    setSelectedPrompt(others[Math.floor(Math.random() * others.length)]);
  }

  const filtered = entries.filter(
    (e) =>
      searchTerm === "" ||
      e.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.prompt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Decision Journal</h2>
          <p className="text-sm text-gray-400 mt-0.5">Prompted, private, timestamped — just for you.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + New Entry
          </button>
        )}
      </div>

      {/* Write Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-300">New Journal Entry</h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-600 hover:text-gray-400 text-sm"
            >
              ✕
            </button>
          </div>

          {/* Prompt toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setUseCustom(false)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                !useCustom ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              Use a prompt
            </button>
            <button
              type="button"
              onClick={() => setUseCustom(true)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                useCustom ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              Write your own
            </button>
          </div>

          {!useCustom ? (
            <div className="space-y-2">
              <div className="bg-indigo-950/50 border border-indigo-800/50 rounded-lg p-4">
                <p className="text-sm text-indigo-200 leading-relaxed">"{selectedPrompt}"</p>
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedPrompt}
                  onChange={(e) => setSelectedPrompt(e.target.value)}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
                >
                  {PROMPTS.map((p, i) => (
                    <option key={i} value={p}>{p.length > 60 ? p.slice(0, 60) + "..." : p}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={randomPrompt}
                  className="bg-gray-800 hover:bg-gray-700 text-gray-400 text-xs px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
                >
                  🎲 Random
                </button>
              </div>
            </div>
          ) : (
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Write your own prompt or question..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          )}

          <div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write honestly. No one will see this but you..."
              rows={6}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
            />
            <div className="text-right text-xs text-gray-600 mt-1">{content.length} chars</div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!content.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Save Entry
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setContent(""); setCustomPrompt(""); }}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      {entries.length > 2 && (
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search entries..."
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
        />
      )}

      {/* Entries */}
      {entries.length === 0 && !showForm && (
        <div className="text-center py-16 text-gray-600">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-sm">No entries yet. Start writing to gain clarity.</p>
          <p className="text-xs mt-2 text-gray-700">Your entries are saved only in this browser.</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden"
          >
            <div
              className="flex items-start justify-between gap-3 p-4 cursor-pointer hover:bg-gray-800/50 transition-colors"
              onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs text-indigo-400 mb-1 truncate">
                  {entry.customPrompt ? "✏️ " : "💬 "}{entry.prompt}
                </p>
                <p className="text-sm text-gray-300 line-clamp-2 leading-relaxed">
                  {expandedId === entry.id ? "" : entry.content}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <span className="text-xs text-gray-500">
                  {new Date(entry.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <span className="text-xs text-gray-600">
                  {expandedId === entry.id ? "▲ collapse" : "▼ expand"}
                </span>
              </div>
            </div>

            {expandedId === entry.id && (
              <div className="px-4 pb-4 border-t border-gray-800 pt-3">
                <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">{entry.content}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-gray-600">
                    {new Date(entry.date).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                    className="text-xs text-gray-600 hover:text-red-400 transition-colors"
                  >
                    Delete entry
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && entries.length > 0 && (
          <p className="text-center text-sm text-gray-600 py-6">No entries match your search.</p>
        )}
      </div>
    </div>
  );
}
