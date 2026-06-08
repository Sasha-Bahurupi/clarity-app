"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Search, Trash2, Edit2, CheckCircle2, Circle } from "lucide-react";

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('/api/tasks');
      setTasks(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTask = async (id: string, currentStatus: boolean) => {
    try {
      await axios.put(`/api/tasks/${id}`, { completed: !currentStatus });
      fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await axios.delete(`/api/tasks/${id}`);
      fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  const todayTasks = filteredTasks.filter(t => !t.completed && new Date(t.deadline).toDateString() === new Date().toDateString() || !t.deadline);
  const upcomingTasks = filteredTasks.filter(t => !t.completed && new Date(t.deadline).toDateString() !== new Date().toDateString() && t.deadline);
  const completedTasks = filteredTasks.filter(t => t.completed);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Tasks & Deadlines</h1>
        <button className="btn-primary px-4 py-2 rounded-lg flex items-center gap-2">
          <Plus size={18} /> New Task
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Search tasks..." 
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-lavender-secondary focus:outline-none focus:ring-2 focus:ring-lavender-primary"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4">
          <h2 className="font-semibold text-lavender-text-secondary">Today ({todayTasks.length})</h2>
          {todayTasks.map(task => (
            <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
          ))}
        </div>
        
        <div className="space-y-4">
          <h2 className="font-semibold text-lavender-text-secondary">Upcoming ({upcomingTasks.length})</h2>
          {upcomingTasks.map(task => (
            <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold text-lavender-text-secondary">Completed ({completedTasks.length})</h2>
          {completedTasks.map(task => (
            <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TaskCard({ task, onToggle, onDelete }: { task: any, onToggle: any, onDelete: any }) {
  return (
    <div className="card flex flex-col gap-3 group relative border-l-4 border-lavender-primary hover:border-lavender-primary-light">
      <div className="flex justify-between items-start">
        <div className="flex gap-2 items-start">
          <button onClick={() => onToggle(task.id, task.completed)} className="mt-1">
            {task.completed ? <CheckCircle2 className="text-lavender-success" size={20} /> : <Circle className="text-lavender-secondary hover:text-lavender-primary" size={20} />}
          </button>
          <div>
            <h3 className={`font-medium ${task.completed ? 'line-through text-gray-400' : ''}`}>{task.title}</h3>
            <p className="text-xs text-lavender-text-secondary mt-1">
              {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No deadline'}
            </p>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
        <span className="text-xs bg-lavender-secondary px-2 py-1 rounded-md text-lavender-primary font-medium">
          {task.priority || 'Medium'}
        </span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
          <button className="text-gray-400 hover:text-lavender-primary"><Edit2 size={16} /></button>
          <button onClick={() => onDelete(task.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
        </div>
      </div>
    </div>
  );
}
