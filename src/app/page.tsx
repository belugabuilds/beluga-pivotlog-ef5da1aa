"use client";

import { useState } from "react";
import HealthSnapshot from "./components/HealthSnapshot";
import DecisionJournal from "./components/DecisionJournal";
import Scorecard from "./components/Scorecard";

type Tab = "snapshot" | "journal" | "scorecard";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("snapshot");

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "snapshot", label: "Health Snapshot", icon: "📊" },
    { id: "journal", label: "Decision Journal", icon: "📝" },
    { id: "scorecard", label: "Pivot · Persist · Close", icon: "🎯" },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Pivot<span className="text-indigo-400">Log</span>
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Private founder clarity tool</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600 bg-gray-800 px-2 py-1 rounded-full">🔒 Local only</span>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <nav className="flex gap-1 bg-gray-900 p-1 rounded-xl">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all duration-150 ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/40"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === "snapshot" && <HealthSnapshot />}
        {activeTab === "journal" && <DecisionJournal />}
        {activeTab === "scorecard" && <Scorecard />}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-8 border-t border-gray-800 mt-8">
        <p className="text-center text-xs text-gray-600">
          All data is stored only in your browser. Nothing is sent anywhere. Ever.
        </p>
      </footer>
    </div>
  );
}
