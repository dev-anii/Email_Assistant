import React, { useState } from 'react';
import { Search, Filter, Mail, CheckCircle2, X } from 'lucide-react';
import { useEmailStore } from '../../store/emailStore';

export default function SearchBar() {
  const {
    searchQuery,
    setSearchQuery,
    unreadOnlyFilter,
    toggleUnreadOnly,
  } = useEmailStore();

  const [inputVal, setInputVal] = useState(searchQuery);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(inputVal);
  };

  const handleClear = () => {
    setInputVal('');
    setSearchQuery('');
  };

  return (
    <form onSubmit={handleSearchSubmit} className="p-3 border-b border-white/10 space-y-2">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Search subjects, senders, content..."
          className="w-full pl-9 pr-8 py-1.5 text-xs rounded-xl glass-input placeholder:text-slate-500"
        />
        {inputVal && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 text-slate-400 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={toggleUnreadOnly}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
            unreadOnlyFilter
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Mail className="w-3 h-3" />
          <span>Unread Only</span>
          {unreadOnlyFilter && <CheckCircle2 className="w-3 h-3 ml-0.5 text-indigo-400" />}
        </button>

        <span className="text-[10px] text-slate-500 font-mono">Real-Time Sync</span>
      </div>
    </form>
  );
}
