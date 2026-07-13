import { useState } from 'react';
import { SendHorizontal } from 'lucide-react';

export default function ChatInput({ onSubmit, disabled, placeholder = 'Type your answer...' }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={2}
        placeholder={placeholder}
        className="flex-1 resize-none rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/30 disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-signal text-ink transition-colors hover:bg-signal-dark disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Send answer"
      >
        <SendHorizontal size={18} />
      </button>
    </form>
  );
}
