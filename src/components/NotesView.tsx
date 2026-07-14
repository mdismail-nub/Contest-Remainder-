import React, { useState } from 'react';
import { FileText, Plus, Trash2, Eye, Edit2, Columns, Save, Sparkles, BookOpen } from 'lucide-react';
import { Note, Contest } from '../types';

interface NotesViewProps {
  notes: Note[];
  contests: Contest[];
  onAddNote: (note: Omit<Note, 'id' | 'updatedAt'>) => void;
  onUpdateNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

export default function NotesView({ notes, contests, onAddNote, onUpdateNote, onDeleteNote }: NotesViewProps) {
  const [selectedNoteId, setSelectedNoteId] = useState<string>(notes[0]?.id || '');
  const [editorMode, setEditorMode] = useState<'edit' | 'preview' | 'split'>('split');

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  const handleCreateNewNote = () => {
    const tempId = `note-${Date.now()}`;
    const newNote = {
      title: 'Untitled Preparation Sheet',
      content: '### New Contest Strategy\n1. Read problem statements carefully.\n2. Sketch edge cases before coding.\n3. Make sure to test memory bounds.',
      contestId: contests[0]?.id || '',
    };
    onAddNote(newNote);
    // Automatically select the last (newest) note once parent updates
  };

  // Sync state changes back
  const handleTitleChange = (title: string) => {
    if (!selectedNote) return;
    onUpdateNote({
      ...selectedNote,
      title,
      updatedAt: new Date().toISOString()
    });
  };

  const handleContentChange = (content: string) => {
    if (!selectedNote) return;
    onUpdateNote({
      ...selectedNote,
      content,
      updatedAt: new Date().toISOString()
    });
  };

  const handleContestChange = (contestId: string) => {
    if (!selectedNote) return;
    onUpdateNote({
      ...selectedNote,
      contestId: contestId === 'none' ? undefined : contestId,
      updatedAt: new Date().toISOString()
    });
  };

  const handleDelete = () => {
    if (!selectedNote) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete "${selectedNote.title}"?`);
    if (confirmDelete) {
      onDeleteNote(selectedNote.id);
      // Select another remaining note
      const remaining = notes.filter(n => n.id !== selectedNote.id);
      if (remaining.length > 0) {
        setSelectedNoteId(remaining[0].id);
      } else {
        setSelectedNoteId('');
      }
    }
  };

  // Simple Markdown to HTML parser supporting basic syntax
  const renderMarkdownHTML = (markdown: string) => {
    if (!markdown) return '';
    let html = markdown;

    // Headings
    html = html.replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-slate-800 mt-4 mb-2">$1</h4>');
    html = html.replace(/^## (.*$)/gim, '<h3 class="text-base font-bold text-slate-800 mt-5 mb-2.5">$1</h3>');
    html = html.replace(/^# (.*$)/gim, '<h2 class="text-lg font-bold text-slate-900 mt-6 mb-3">$1</h2>');

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
    
    // Inline code
    html = html.replace(/`(.*?)`/g, '<code class="px-1.5 py-0.5 bg-slate-50 font-mono text-[11px] rounded text-indigo-600 border border-slate-100">$1</code>');

    // Code blocks
    html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-xs my-4 overflow-x-auto leading-relaxed">$1</pre>');

    // Lists
    html = html.replace(/^\s*-\s*(.*$)/gim, '<li class="ml-4 list-disc text-slate-600 mb-1">$1</li>');
    html = html.replace(/^\s*\d+\.\s*(.*$)/gim, '<li class="ml-4 list-decimal text-slate-600 mb-1">$1</li>');

    // Line breaks
    html = html.replace(/\n/g, '<br/>');

    return html;
  };

  // Load a template helper
  const loadTemplate = (type: 'cpp' | 'py' | 'dsu') => {
    if (!selectedNote) return;
    let templateText = '';
    if (type === 'cpp') {
      templateText = `### Fast I/O C++ Competitive Programming Template
\`\`\`cpp
#include <bits/stdc++.h>
using namespace std;

#define FAST_IO ios_base::sync_with_stdio(false); cin.tie(NULL);
#define ll long long
#define pb push_back

void solve() {
    // Write problem solution here
}

int main() {
    FAST_IO
    int t;
    cin >> t;
    while(t--) {
        solve();
    }
    return 0;
}
\`\`\``;
    } else if (type === 'py') {
      templateText = `### Fast I/O Python Competitive Programming Template
\`\`\`python
import sys

def solve():
    # Read variables
    # n = int(sys.stdin.readline())
    pass

def main():
    input = sys.stdin.readline
    t = int(input())
    for _ in range(t):
        solve()

if __name__ == '__main__':
    main()
\`\`\``;
    } else if (type === 'dsu') {
      templateText = `### Disjoint Set Union (DSU) Data Structure
\`\`\`cpp
struct DSU {
    vector<int> parent, rnk;
    DSU(int n) {
        parent.resize(n);
        rnk.resize(n, 0);
        iota(parent.begin(), parent.end(), 0);
    }
    int find_set(int v) {
        if (v == parent[v]) return v;
        return parent[v] = find_set(parent[v]);
    }
    void union_sets(int a, int b) {
        a = find_set(a);
        b = find_set(b);
        if (a != b) {
            if (rnk[a] < rnk[b]) swap(a, b);
            parent[b] = a;
            if (rnk[a] == rnk[b]) rnk[a]++;
        }
    }
};
\`\`\``;
    }

    handleContentChange(selectedNote.content + '\n\n' + templateText);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12 h-[calc(100vh-140px)]">
      
      {/* NOTES SIDEBAR LISTING */}
      <div className="lg:col-span-3 bg-white border border-slate-900/5 rounded-[24px] p-5 shadow-xs flex flex-col justify-between h-full">
        <div>
          <div className="flex items-center justify-between mb-5 px-1">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <FileText size={15} className="text-indigo-500" />
              <span>Contest Sheets</span>
            </h4>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full font-bold">
              {notes.length}
            </span>
          </div>

          <button
            onClick={handleCreateNewNote}
            className="w-full mb-4 py-2.5 bg-brand-lime text-black font-display font-semibold text-xs rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus size={14} />
            <span>Create New Note</span>
          </button>

          {/* List scroll */}
          <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[calc(100vh-320px)] pr-1">
            {notes.map((note) => {
              const associatedContest = contests.find(c => c.id === note.contestId);
              return (
                <button
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all cursor-pointer ${
                    selectedNoteId === note.id
                      ? 'bg-slate-50 border-slate-100 font-semibold'
                      : 'bg-white border-transparent hover:bg-slate-50/50 hover:border-slate-100 text-slate-600'
                  }`}
                >
                  <span className="text-slate-800 block truncate font-semibold">{note.title}</span>
                  <div className="flex items-center justify-between mt-2.5 text-[9px] text-slate-400 font-mono">
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                    {associatedContest && (
                      <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full shrink-0 truncate max-w-24">
                        Linked
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates suggestions */}
        {selectedNote && (
          <div className="bg-[#FAFBFD] p-4.5 rounded-2xl border border-slate-100 mt-4">
            <span className="text-[9px] text-slate-400 font-semibold uppercase font-mono block mb-2.5">Quick templates</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button 
                onClick={() => loadTemplate('cpp')}
                className="py-1 bg-white border border-slate-100 text-[10px] font-mono text-slate-600 hover:text-slate-950 rounded-lg shadow-2xs hover:scale-105 transition-all cursor-pointer"
              >
                C++ I/O
              </button>
              <button 
                onClick={() => loadTemplate('py')}
                className="py-1 bg-white border border-slate-100 text-[10px] font-mono text-slate-600 hover:text-slate-950 rounded-lg shadow-2xs hover:scale-105 transition-all cursor-pointer"
              >
                Python
              </button>
              <button 
                onClick={() => loadTemplate('dsu')}
                className="py-1 bg-white border border-slate-100 text-[10px] font-mono text-slate-600 hover:text-slate-950 rounded-lg shadow-2xs hover:scale-105 transition-all cursor-pointer"
              >
                DSU
              </button>
            </div>
          </div>
        )}
      </div>

      {/* NOTES WRITER EDITOR */}
      <div className="lg:col-span-9 bg-white border border-slate-900/5 rounded-[24px] p-6 shadow-xs flex flex-col h-full overflow-hidden">
        {selectedNote ? (
          <div className="flex flex-col h-full justify-between">
            {/* Top Toolbar panel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 pb-4 mb-4">
              <div className="flex-1 flex flex-col sm:flex-row gap-3">
                <input 
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="bg-transparent font-display font-bold text-lg text-slate-800 focus:outline-none flex-1 placeholder:text-slate-400"
                  placeholder="Note Title"
                />

                {/* Link Contest Selector */}
                <select
                  value={selectedNote.contestId || 'none'}
                  onChange={(e) => handleContestChange(e.target.value)}
                  className="bg-slate-50 text-[11px] text-slate-600 border border-slate-100 rounded-xl px-3 py-1.5 focus:outline-none max-w-44"
                >
                  <option value="none">Link Contest</option>
                  {contests.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              {/* View Split Mode selectors */}
              <div className="flex items-center gap-3">
                <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 shrink-0">
                  {[
                    { mode: 'edit', icon: Edit2 },
                    { mode: 'preview', icon: Eye },
                    { mode: 'split', icon: Columns },
                  ].map((btn) => {
                    const Icon = btn.icon;
                    return (
                      <button
                        key={btn.mode}
                        onClick={() => setEditorMode(btn.mode as 'edit' | 'preview' | 'split')}
                        className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                          editorMode === btn.mode 
                            ? 'bg-white text-slate-800 shadow-xs' 
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                        title={`${btn.mode} Mode`}
                      >
                        <Icon size={13} />
                      </button>
                    );
                  })}
                </div>

                <button 
                  onClick={handleDelete}
                  className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-xl transition-all cursor-pointer"
                  title="Delete Note"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Split panels area */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0 overflow-hidden mb-4">
              {/* Write Textarea Panel */}
              {(editorMode === 'edit' || editorMode === 'split') && (
                <div className={`${editorMode === 'split' ? 'md:col-span-6' : 'md:col-span-12'} flex flex-col h-full`}>
                  <textarea
                    value={selectedNote.content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    className="w-full flex-1 bg-[#FAFBFD] border border-slate-900/5 rounded-2xl p-4 text-slate-800 font-mono text-xs focus:outline-none resize-none leading-relaxed"
                    placeholder="Write contest tips, templates, and problems strategy here using Markdown..."
                  />
                </div>
              )}

              {/* Live Render Preview Panel */}
              {(editorMode === 'preview' || editorMode === 'split') && (
                <div className={`${editorMode === 'split' ? 'md:col-span-6' : 'md:col-span-12'} h-full overflow-y-auto bg-white border border-slate-50 rounded-2xl p-5`}>
                  <div className="prose prose-slate max-w-none text-xs">
                    {selectedNote.content ? (
                      <div 
                        className="markdown-body" 
                        dangerouslySetInnerHTML={{ __html: renderMarkdownHTML(selectedNote.content) }} 
                      />
                    ) : (
                      <p className="text-slate-400 italic">No notes written yet. Start writing in the editor panel!</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Markdown cheat hint line */}
            <div className="border-t border-slate-50 pt-3 flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Supports: # Headings, **Bold**, \`Code\`, \`\`\`Codeblocks\`\`\`, and Lists.</span>
              <span>Updated: {new Date(selectedNote.updatedAt).toLocaleTimeString()}</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-24">
            <BookOpen className="text-slate-300 mb-3" size={36} />
            <p className="text-sm text-slate-500 font-medium">No notes available.</p>
            <button 
              onClick={handleCreateNewNote}
              className="mt-4 px-4 py-2 bg-brand-lime text-black font-semibold text-xs rounded-xl"
            >
              Add your first note
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
