"use client";

import { useState } from "react";
import { Mic, Send, Command } from "lucide-react";
import axios from "axios";

export default function VoiceModePage() {
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [log, setLog] = useState<{msg: string, isUser: boolean}[]>([]);

  const handleToggleListen = () => {
    setListening(!listening);
    if (!listening) {
      setTimeout(() => {
        setListening(false);
        setLog([...log, { msg: "Added task: 'Buy milk' due tomorrow 5:00 PM", isUser: false }]);
      }, 3000);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    setLog([...log, { msg: text, isUser: true }]);
    setText("");
    
    // Simulate AI parsing
    setTimeout(() => {
      setLog(prev => [...prev, { msg: "Got it! Added to your tasks.", isUser: false }]);
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto mt-12">
      <div className="text-center space-y-4 mb-12">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Mic size={28} className="text-lavender-primary" /> Voice Mode
        </h1>
        <p className="text-lavender-text-secondary">Hands-free task management</p>
      </div>

      <div className="flex flex-col items-center justify-center py-12">
        <button 
          onClick={handleToggleListen}
          className={`w-32 h-32 rounded-full flex flex-col items-center justify-center gap-2 transition-all duration-300 shadow-xl ${
            listening 
              ? 'bg-red-50 text-red-500 border-4 border-red-200 animate-pulse' 
              : 'bg-white text-lavender-primary border-4 border-lavender-secondary hover:border-lavender-primary-light'
          }`}
        >
          <Mic size={48} />
          <span className="font-semibold">{listening ? 'Listening...' : 'Tap to Speak'}</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-lavender-secondary">
        <div className="space-y-4 mb-6 min-h-32 max-h-64 overflow-y-auto">
          {log.length === 0 ? (
            <div className="text-center text-gray-400 mt-8">Try saying: "Add task buy milk tomorrow at 5pm"</div>
          ) : (
            log.map((entry, i) => (
              <div key={i} className={`flex ${entry.isUser ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2 rounded-2xl max-w-[80%] ${
                  entry.isUser ? 'bg-lavender-primary text-white rounded-tr-sm' : 'bg-lavender-secondary text-lavender-text rounded-tl-sm'
                }`}>
                  {entry.msg}
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input 
            type="text" 
            placeholder="Or type command..." 
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-lavender-primary"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="bg-lavender-primary text-white p-3 rounded-xl hover:bg-lavender-primary-light transition-colors">
            <Send size={20} />
          </button>
        </form>
      </div>

      <div className="text-sm text-lavender-text-secondary bg-lavender-secondary/50 p-4 rounded-xl">
        <h3 className="font-semibold flex items-center gap-2 mb-2 text-lavender-text"><Command size={16} /> Command Examples</h3>
        <ul className="list-disc list-inside space-y-1">
          <li>"Hey Flow, add task [title] [when]"</li>
          <li>"Hey Flow, complete [task name]"</li>
          <li>"Hey Flow, show my tasks"</li>
          <li>"Hey Flow, start focus mode"</li>
        </ul>
      </div>
    </div>
  );
}
