import { Bot, User } from 'lucide-react';

export default function ChatBubble({ role, children, meta }) {
  const isAi = role === 'ai';

  return (
    <div className={`flex animate-fade-slide-up gap-3 ${isAi ? '' : 'flex-row-reverse'}`}>
      <div
        className={`mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
          isAi ? 'bg-white/10 text-signal' : 'bg-signal text-ink'
        }`}
      >
        {isAi ? <Bot size={16} /> : <User size={16} />}
      </div>

      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isAi
            ? 'border border-white/10 bg-white/[0.06] text-white/90'
            : 'bg-signal text-ink'
        }`}
      >
        {children}
        {meta && <div className="mt-2 text-xs opacity-70">{meta}</div>}
      </div>
    </div>
  );
}
