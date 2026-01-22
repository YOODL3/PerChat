import React from 'react';
import { Note } from '../types';

interface SidebarProps {
  notes: Note[];
  onDeleteNote: (id: string) => void;
  onCopyNote: (content: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ notes, onDeleteNote, onCopyNote }) => {
  return (
    <div className="w-80 border-l border-border bg-surface flex flex-col h-full font-mono">
      <div className="p-4 border-b border-border">
        <h2 className="text-sm uppercase tracking-widest text-muted">Saved Notes</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {notes.length === 0 ? (
          <div className="text-muted text-xs italic">No notes saved. Save prompts from the chat input.</div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="border border-border p-3 bg-background group">
              <div className="text-xs text-muted mb-2 border-b border-border/50 pb-1 flex justify-between">
                <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                <span>{new Date(note.timestamp).toLocaleTimeString()}</span>
              </div>
              <p className="text-sm whitespace-pre-wrap line-clamp-6 mb-3">{note.content}</p>
              <div className="flex gap-2 justify-end border-t border-border/50 pt-2 opacity-50 group-hover:opacity-100 transition-opacity">
                 <button 
                  onClick={() => onCopyNote(note.content)}
                  className="text-xs uppercase text-text hover:underline"
                >
                  Copy
                </button>
                <span className="text-border">|</span>
                <button 
                  onClick={() => onDeleteNote(note.id)}
                  className="text-xs uppercase text-red-400 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
