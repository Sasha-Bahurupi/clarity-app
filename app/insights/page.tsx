"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { TrendingUp, Flame, CheckSquare, Zap, Clock } from "lucide-react";

export default function InsightsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const res = await axios.get('/api/insights');
      setData(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  if (!data) return <div className="p-8 text-center text-gray-500">Loading insights...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Insights Dashboard</h1>
        <select className="bg-white border border-gray-200 rounded-lg px-3 py-2">
          <option>Last 30 Days</option>
          <option>Last 7 Days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-2 text-lavender-text-secondary mb-2">
            <TrendingUp size={16} /> Score
          </div>
          <div className="text-3xl font-bold">{data.productivityScore}/100</div>
          <div className="text-sm text-lavender-success mt-1">▲ +12</div>
        </div>
        
        <div className="card">
          <div className="flex items-center gap-2 text-lavender-text-secondary mb-2">
            <Flame size={16} /> Streak
          </div>
          <div className="text-3xl font-bold">47 days</div>
          <div className="text-sm text-yellow-500 mt-1">🔥 Keep it up!</div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 text-lavender-text-secondary mb-2">
            <CheckSquare size={16} /> Tasks
          </div>
          <div className="text-3xl font-bold">{data.completedTasks}</div>
          <div className="text-sm text-lavender-success mt-1">▲ +15 vs last</div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 text-lavender-text-secondary mb-2">
            <Zap size={16} /> Efficiency
          </div>
          <div className="text-3xl font-bold">{data.completionRate}%</div>
          <div className="text-sm text-lavender-success mt-1">Completion rate</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card min-h-64">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Clock size={20} /> Your Peak Hours</h2>
          <div className="flex items-end justify-center h-40 gap-2">
            {/* Mock chart bars */}
            {[20, 30, 80, 100, 60, 40, 20].map((h, i) => (
              <div key={i} className="w-8 bg-lavender-secondary rounded-t-sm relative group">
                <div className="absolute bottom-0 w-full bg-lavender-primary rounded-t-sm transition-all duration-1000" style={{ height: `${h}%` }}></div>
              </div>
            ))}
          </div>
          <p className="text-center mt-4 font-medium">{data.peakHour ? `${data.peakHour} is your best time!` : 'Not enough data yet'}</p>
        </div>

        <div className="card min-h-64">
          <h2 className="text-lg font-bold mb-4">Completion by Day</h2>
          <div className="flex items-end justify-between h-40 gap-2 px-4">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-8 h-32 bg-lavender-secondary rounded-full flex items-end">
                  <div className={`w-full bg-lavender-primary rounded-full transition-all duration-1000`} style={{ height: `${Math.random() * 80 + 20}%` }}></div>
                </div>
                <span className="text-xs text-lavender-text-secondary font-medium">{day}</span>
              </div>
            ))}
          </div>
          <p className="text-center mt-2 font-medium">{data.bestDay ? `${data.bestDay} is your best day!` : 'Not enough data'}</p>
        </div>
      </div>

      <div className="card bg-gradient-to-br from-lavender-secondary to-white border border-lavender-primary-light">
        <h2 className="text-lg font-bold mb-4">💡 Smart Suggestions</h2>
        <div className="space-y-3">
          {data.suggestions?.length > 0 ? data.suggestions.map((s: any, i: number) => (
            <div key={i} className="flex gap-3">
              <div className="text-2xl">{s.message.split(' ')[0]}</div>
              <div>
                <p className="font-medium">{s.message.substring(2)}</p>
                <p className="text-sm text-lavender-text-secondary">{s.action}</p>
              </div>
            </div>
          )) : (
            <p className="text-lavender-text-secondary">Keep completing tasks to unlock AI suggestions!</p>
          )}
        </div>
      </div>
    </div>
  );
}
