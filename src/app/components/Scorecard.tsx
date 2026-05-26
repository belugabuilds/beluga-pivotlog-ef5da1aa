"use client";

import { useState, useEffect } from "react";

interface DimensionOption {
  label: string;
  value: number;
  description: string;
}

interface Dimension {
  id: string;
  category: string;
  question: string;
  weight: number;
  options: DimensionOption[];
}

interface ScorecardSave {
  id: string;
  date: string;
  answers: Record<string, number>;
  overrideNote: string;
  recommendation: string;
  score: number;
}

const STORAGE_KEY = "pivotlog_scorecards";

const DIMENSIONS: Dimension[] = [
  {
    id: "runway",
    category: "Financial Runway",
    question: "How much runway do you have left?",
    weight: 3,
    options: [
      { label: "Less than 1 month", value: 0, description: "Critical — immediate action needed" },
      { label: "1–3 months", value: 1, description: "Urgent — very limited time" },
      { label: "3–6 months", value: 2, description: "Tight but workable" },
      { label: "6–12 months", value: 3, description: "Reasonable buffer" },
      { label: "12+ months", value: 4, description: "Strong position" },
    ],
  },
  {
    id: "revenue_trend",
    category: "Financial Runway",
    question: "What is your revenue trend over the last 3 months?",
    weight: 2,
    options: [
      { label: "Declining significantly", value: 0, description: "Down >20%" },
      { label: "Flat or slightly declining", value: 1, description: "Stagnant" },
      { label: "Flat or slightly growing", value: 2, description: "Holding steady" },
      { label: "Growing steadily", value: 3, description: "Clear positive signal" },
      { label: "Growing fast", value: 4, description: "Strong traction" },
    ],
  },
  {
    id: "energy",
    category: "Personal Energy",
    question: "How would you describe your current energy and motivation?",
    weight: 2,
    options: [
      { label: "Completely burnt out", value: 0, description: "Dreading work daily" },
      { label: "Low and declining", value: 1, description: "Hard to push through" },
      { label: "Mixed — some days good", value: 2, description: "Inconsistent" },
      { label: "Generally engaged", value: 3, description: "Mostly showing up"},
      { label: "Energized and committed", value: 4, description: "Genuinely excited" },
    ],
  },
  {
    id: "health",
    category: "Personal Energy",
    question: "How is this affecting your health and personal life?",
    weight: 2,
    options: [
      { label: "Severe impact — unsustainable", value: 0, description: "Sleep, relationships, health suffering badly" },
      { label: "Noticeable strain", value: 1, description: "Sacrificing more than comfortable" },
      { label: "Manageable trade-offs", value: 2, description: "Aware of the cost, coping" },
      { label: "Mostly okay", value: 3, description: "Minor strain, sustainable" },
      { label: "Healthy balance", value: 4, description: "Not compromising life quality" },
    ],
  },
  {
    id: "market_signal",
    category: "Market Signal",
    question: "What signal is the market giving you?",
    weight: 3,
    options: [
      { label: "No interest at all", value: 0, description: "Silence or rejection" },
      { label: "Tepid — some curiosity but no buy", value: 1, description: "Engagement without conversion" },
      { label: "Mixed signals", value: 2, description: "Some paying customers, some churn" },
      { label: "Clear interest, growing slowly", value: 3, description: "People want this" },
      { label: "Strong pull — demand is there", value: 4, description: "You can barely keep up" },
    ],
  },
  {
    id: "differentiation",
    category: "Market Signal",
    question: "Do you have a clear reason customers choose you over alternatives?",
    weight: 1,
    options: [
      { label: "No — I can't articulate it", value: 0, description: "Unclear positioning" },
      { label: "Vague — I think so but not proven", value: 1, description: "Hypothesis, not validated" },
      { label: "Partially — some customers get it", value: 2, description: "Inconsistent" },
      { label: "Yes — customers confirm it", value: 3, description: "Validated differentiator" },
      { label: "Strongly — it drives referrals", value: 4, description: "Core to growth" },
    ],
  },
  {
    id: "support",
    category: "Support System",
    question: "How strong is your personal support system?",
    weight: 1,
    options: [
      { label: "Isolated — no one around me understands", value: 0, description: "Alone with this" },
      { label: "Limited — one or two strained relationships", value: 1, description: "Thin support" },
      { label: "Some support but under stress", value: 2, description: "Tolerated but not thriving" },
      { label: "Good support from key people", value: 3, description: "Family/friends backing me" },
      { label: "Strong backing — people believe in me", value: 4, description: "Real tailwind" },
    ],
  },
  {
    id: "alternatives",
    category: "Support System",
    question: "How do you feel about your alternatives if you stopped?",
    weight: 1,
    options: [
      { label: "Terrified — no real options", value: 0, description: "Trapped" },
      { label: "Anxious — options exist but feel scary", value: 1, description: "Fear-driven decision making" },
      { label: "Neutral — could find something", value: 2, description: "Not excited but okay" },
      { label: "Okay — have a clear fallback", value: 3, description: "Low fear of stopping" },
      { label: "Good — would actually welcome a change", value: 4, description: "Decision from choice, not fear" },
    ],
  },
];

function getRecommendation(score: number, maxScore: number): { label: string; color: string; description: string } {
  const pct = score / maxScore;
  if (pct >= 0.72) {
    return {
      label: "Persist",
      color: "emerald",
      description:
        "Your signals lean positive. You have enough fuel — financially, personally, and in the market — to keep going with intention. Focus on doubling down on what's working rather than trying to fix everything at once.",
    };
  } else if (pct >= 0.45) {
    return {
      label: "Pivot",
      color: "amber",
      description:
        "Something material needs to change. Your situation has real assets but the current approach isn't working well enough. Consider a focused pivot in positioning, audience, or offer — ideally one you can validate quickly without burning more runway.",
    };
  } else {
    return {
      label: "Seriously Consider Closing",
      color: "red",
      description:
        "The signals across multiple dimensions are difficult to ignore. Continuing on the current path may cause more harm than good. This doesn't mean failure — it may be the most strategic decision you can make for your own future.",
    };
  }
}

export default function Scorecard() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [overrideNote, setOverrideNote] = useState("");
  const [saved, setSaved] = useState<ScorecardSave[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setSaved(JSON.parse(stored));
    } catch {}
  }, []);

  const answeredCount = Object.keys(answers).length;
  const totalWeight = DIMENSIONS.reduce((sum, d) => sum + d.weight, 0);
  const maxScore = totalWeight * 4;

  const score = DIMENSIONS.reduce((sum, d) => {
    if (answers[d.id] !== undefined) {
      return sum + answers[d.id] * d.weight;
    }
    return sum;
  }, 0);

  const isComplete = answeredCount === DIMENSIONS.length;
  const rec = isComplete ? getRecommendation(score, maxScore) : null;

  function handleAnswer(dimId: string, value: number) {
    setAnswers((prev) => ({ ...prev, [dimId]: value }));
  }

  function handleSave() {
    if (!isComplete) return;
    const rec = getRecommendation(score, maxScore);
    const entry: ScorecardSave = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      answers: { ...answers },
      overrideNote,
      recommendation: rec.label,
      score,
    };
    const updated = [entry, ...saved];
    setSaved(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  }

  function handleReset() {
    setAnswers({});
    setOverrideNote("");
  }

  function handleDeleteSave(id: string) {
    const updated = saved.filter((s) => s.id !== id);
    setSaved(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  const categories = [...new Set(DIMENSIONS.map((d) => d.category))];

  const recColorMap: Record<string, string> = {
    emerald: "border-emerald-700 bg-emerald-950/30",
    amber: "border-amber-700 bg-amber-950/30",
    red: "border-red-700 bg-red-950/30",
  };

  const recTextMap: Record<string, string> = {
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    red: "text-red-400",
  };

  const recBadgeMap: Record<string, string> = {
    emerald: "bg-emerald-900/50 text-emerald-300 border border-emerald-700/50",
    amber: "bg-amber-900/50 text-amber-300 border border-amber-700/50",
    red: "bg-red-900/50 text-red-300 border border-red-700/50",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Pivot · Persist · Close Scorecard</h2>
          <p className="text-sm text-gray-400 mt-0.5">Honest self-assessment across 4 dimensions.</p>
        </div>
        <div className="flex gap-2">
          {saved.length > 0 && (
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-sm text-gray-400 hover:text-gray-200 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors"
            >
              History ({saved.length})
            </button>
          )}
          {answeredCount > 0 && (
            <button
              onClick={handleReset}
              className="text-sm text-gray-500 hover:text-gray-300 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{answeredCount} of {DIMENSIONS.length} answered</span>
          {isComplete && (
            <span className="text-indigo-400">Score: {score}/{maxScore} ({Math.round((score/maxScore)*100)}%)</span>
          )}
        </div>
        <div className="w-full bg-gray-800 rounded-full h-1.5">
          <div
            className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${(answeredCount / DIMENSIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Dimensions */}
      {categories.map((cat) => (
        <div key={cat} className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-800 pb-2">
            {cat}
          </h3>
          {DIMENSIONS.filter((d) => d.category === cat).map((dim) => (
            <div
              key={dim.id}
              className={`bg-gray-900 rounded-xl p-4 border transition-colors ${
                answers[dim.id] !== undefined ? "border-gray-600" : "border-gray-800"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <p className="text-sm font-medium text-gray-200">{dim.question}</p>
                <span className="text-xs text-gray-600 shrink-0 ml-2">weight: {dim.weight}x</span>
              </div>
              <div className="space-y-1.5">
                {dim.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleAnswer(dim.id, opt.value)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                      answers[dim.id] === opt.value
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    }`}
                  >
                    <span className="font-medium">{opt.label}</span>
                    <span className={`ml-2 text-xs ${
                      answers[dim.id] === opt.value ? "text-indigo-200" : "text-gray-500"
                    }`}>
                      — {opt.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Result */}
      {isComplete && rec && (
        <div className={`border rounded-xl p-5 space-y-4 ${recColorMap[rec.color]}`}>
          <div className="flex items-center gap-3">
            <span className={`text-2xl font-bold ${recTextMap[rec.color]}`}>
              {rec.label}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${recBadgeMap[rec.color]}`}>
              {Math.round((score / maxScore) * 100)}% score
            </span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{rec.description}</p>
          <div className="border-t border-gray-700 pt-4">
            <label className="block text-xs font-medium text-gray-400 mb-2">
              Your notes / override (optional)
            </label>
            <textarea
              value={overrideNote}
              onChange={(e) => setOverrideNote(e.target.value)}
              placeholder="Add context, disagree with the result, or note what you plan to do..."
              rows={3}
              className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>
          <button
            onClick={handleSave}
            className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
              justSaved
                ? "bg-emerald-700 text-white"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {justSaved ? "✓ Saved!" : "Save Scorecard"}
          </button>
        </div>
      )}

      {/* History */}
      {showHistory && saved.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-300">Past Scorecards</h3>
          {saved.map((s) => {
            const pct = Math.round((s.score / maxScore) * 100);
            const color = pct >= 72 ? "emerald" : pct >= 45 ? "amber" : "red";
            return (
              <div key={s.id} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`font-semibold text-sm ${recTextMap[color]}`}>{s.recommendation}</span>
                    <span className="text-xs text-gray-500 ml-3">{pct}% score</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">
                      {new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <button
                      onClick={() => handleDeleteSave(s.id)}
                      className="text-xs text-gray-600 hover:text-red-400 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                {s.overrideNote && (
                  <p className="mt-2 text-xs text-gray-400 italic border-l-2 border-gray-700 pl-3">{s.overrideNote}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
