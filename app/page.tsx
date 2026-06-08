"use client";

import { useState, useEffect } from "react";
import { Check, Flame, Star, Zap, Plus } from "lucide-react";
import axios from "axios";

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('/api/tasks');
      setTasks(res.data.slice(0, 5)); // Just show a few for the dashboard
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await axios.post('/api/tasks', { title: newTaskTitle, deadline: new Date() });
      setNewTaskTitle("");
      fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const todayFocus = tasks.find(t => !t.completed && t.priority === "High") || tasks.find(t => !t.completed);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Good morning, Creator!</h1>
          <p className="italic text-lavender-text-secondary font-serif text-lg">
            "You didn't come this far to only come this far."
          </p>
        </div>
        <div className="flex gap-4">
          <div className="streak flex items-center gap-1 shadow-sm">
            <Flame size={18} /> 47 days
          </div>
          <div className="points-badge shadow-sm border border-yellow-200">
            <Star size={16} fill="currentColor" /> 1,250 pts
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card border-l-4 border-lavender-primary">
          <h3 className="text-sm font-semibold text-lavender-text-secondary uppercase tracking-wider mb-2">Today's Focus</h3>
          <p className="text-xl font-medium">{todayFocus ? todayFocus.title : "No pending tasks! 🎉"}</p>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-lavender-text-secondary uppercase tracking-wider mb-2">Progress</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-3 bg-lavender-secondary rounded-full overflow-hidden">
              <div className="h-full bg-lavender-primary rounded-full w-[80%]"></div>
            </div>
            <span className="font-bold">80%</span>
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-lavender-text-secondary uppercase tracking-wider mb-2">Quick Add</h3>
          <form onSubmit={handleQuickAdd} className="flex gap-2">
            <input
              type="text"
              placeholder="What's next?"
              className="flex-1 border-none bg-lavender-secondary rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lavender-primary"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
            />
            <button type="submit" className="bg-lavender-primary text-white p-2 rounded-lg hover:bg-lavender-primary-light transition-colors">
              <Plus size={18} />
            </button>
          </form>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Zap size={20} className="text-yellow-500" /> Power-Ups Available
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card bg-gradient-to-br from-purple-50 to-white border border-purple-100 cursor-pointer hover:border-purple-300">
            <div className="font-bold text-lg">🧪 Focus Potion</div>
            <div className="text-sm text-lavender-text-secondary mt-1">2 remaining</div>
          </div>
          <div className="card bg-gradient-to-br from-blue-50 to-white border border-blue-100 cursor-pointer hover:border-blue-300">
            <div className="font-bold text-lg">❄️ Time Freeze</div>
            <div className="text-sm text-lavender-text-secondary mt-1">1 remaining</div>
          </div>
          <div className="card bg-gradient-to-br from-amber-50 to-white border border-amber-100 cursor-pointer hover:border-amber-300 opacity-50 grayscale">
            <div className="font-bold text-lg">✨ Clarity Boost</div>
            <div className="text-sm text-lavender-text-secondary mt-1">0 remaining</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4">Today's Tasks</h2>
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <p className="text-center text-lavender-text-secondary py-4">No tasks for today. Enjoy your day!</p>
          ) : (
            tasks.map(task => (
              <div key={task.id} className={`flex items-center justify-between p-3 rounded-xl border ${task.completed ? 'bg-gray-50 border-gray-100' : 'bg-white border-lavender-secondary'} transition-all`}>
                <div className="flex items-center gap-3">
                  <button className={`w-6 h-6 rounded-md flex items-center justify-center border ${task.completed ? 'bg-lavender-success border-lavender-success text-white' : 'border-lavender-primary text-transparent hover:bg-lavender-secondary'}`}>
                    <Check size={14} />
                  </button>
                  <span className={`${task.completed ? 'line-through text-gray-400' : 'text-lavender-text font-medium'}`}>
                    {task.title}
                  </span>
                </div>
                <div className="text-sm text-lavender-text-secondary">
                  {task.deadline ? new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Anytime'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
