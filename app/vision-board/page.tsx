"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Plus, Download, Settings, Image as ImageIcon } from "lucide-react";

export default function VisionBoardPage() {
  const [items, setItems] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await axios.get('/api/vision');
      setItems(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await axios.post('/api/vision', {
          imageBase64: reader.result,
          position: items.length
        });
        fetchItems();
      } catch (err) {
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
  };

  // We want a 3x3 grid (9 slots)
  const slots = Array.from({ length: 9 }).map((_, i) => items[i] || null);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ImageIcon size={28} className="text-lavender-primary" /> Vision Board
        </h1>
        <div className="flex gap-2">
          <button className="btn-secondary px-3 py-2 rounded-lg flex items-center gap-2">
            <Download size={18} /> Export
          </button>
          <button className="btn-secondary px-3 py-2 rounded-lg flex items-center gap-2">
            <Settings size={18} /> Customize
          </button>
        </div>
      </div>

      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
      />

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-lavender-secondary">
        <div className="grid grid-cols-3 gap-4 aspect-square max-w-3xl mx-auto">
          {slots.map((item, i) => (
            <div 
              key={i} 
              className={`rounded-xl overflow-hidden border-2 border-dashed ${item ? 'border-transparent' : 'border-lavender-primary-light hover:bg-lavender-secondary cursor-pointer'} flex flex-col items-center justify-center relative group transition-colors`}
              onClick={() => !item && fileInputRef.current?.click()}
            >
              {item ? (
                <>
                  <img src={item.imageUrl} alt={item.caption || 'Vision board item'} className="w-full h-full object-cover" />
                  {item.caption && (
                    <div className="absolute bottom-0 w-full bg-black/50 text-white text-xs p-2 text-center backdrop-blur-sm">
                      {item.caption}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-lavender-primary flex flex-col items-center">
                  <Plus size={32} className="mb-2" />
                  <span className="font-medium text-sm">Add Image</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
