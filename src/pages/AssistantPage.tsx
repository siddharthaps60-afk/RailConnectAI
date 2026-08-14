import { useState, useRef, useEffect } from 'react';
import { useTrains, useStations } from '@/hooks/useData';
import { useRouter } from '@/contexts/RouterContext';
import { Card } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { TrainTypeBadge } from '@/components/TrainType';
import {
  Bot,
  Send,
  Sparkles,
  TrainFront,
  ArrowRight,
  Lightbulb,
  TrendingUp,
  Clock,
  Wallet,
} from 'lucide-react';
import { formatINR, formatDuration, stationByCode } from '@/lib/utils';
import type { Train } from '@/types';

interface Msg {
  role: 'user' | 'bot';
  text: string;
  trains?: Train[];
}

const SUGGESTIONS = [
  'Cheapest train from Delhi to Mumbai',
  'Fastest train to Chennai',
  'Which trains have AC First Class?',
  'Recommend a train for Howrah',
];

export function AssistantPage() {
  const { trains } = useTrains();
  const { stations } = useStations();
  const { navigate } = useRouter();
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'bot', text: "Hi! I'm your AI travel assistant. Ask me about trains, fares, routes, or travel tips — or pick a suggestion below." },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const findTrains = (query: string): Train[] => {
    const q = query.toLowerCase();
    return trains.filter((t) => {
      const from = stationByCode(stations, t.source_code)?.city.toLowerCase() ?? '';
      const to = stationByCode(stations, t.dest_code)?.city.toLowerCase() ?? '';
      const matchesCity = (city: string) => q.includes(city) || q.includes(t.source_code.toLowerCase()) || q.includes(t.dest_code.toLowerCase());
      return matchesCity(from) || matchesCity(to) || q.includes(t.name.toLowerCase()) || q.includes(t.number) || q.includes(t.type.toLowerCase());
    });
  };

  const respond = (query: string): Msg => {
    const q = query.toLowerCase();
    const matched = findTrains(query);

    if (q.includes('cheapest') || q.includes('cheapest train') || q.includes('low fare') || q.includes('budget')) {
      const sorted = (matched.length ? matched : trains).sort((a, b) => Math.min(...a.classes.map((c) => c.fare)) - Math.min(...b.classes.map((c) => c.fare)));
      const top = sorted.slice(0, 3);
      const fare = top[0] ? Math.min(...top[0].classes.map((c) => c.fare)) : 0;
      return {
        role: 'bot',
        text: `The cheapest option is ${top[0]?.name} (${top[0]?.number}) starting at ${formatINR(fare)}. Here are the top 3 affordable trains:`,
        trains: top,
      };
    }
    if (q.includes('fastest') || q.includes('quickest') || q.includes('shortest')) {
      const sorted = (matched.length ? matched : trains).sort((a, b) => a.duration_min - b.duration_min);
      const top = sorted.slice(0, 3);
      return {
        role: 'bot',
        text: `The fastest is ${top[0]?.name} taking ${formatDuration(top[0]?.duration_min ?? 0)}. Top picks:`,
        trains: top,
      };
    }
    if (q.includes('ac first') || q.includes('1a') || q.includes('first class')) {
      const with1A = (matched.length ? matched : trains).filter((t) => t.classes.some((c) => c.code === '1A'));
      return {
        role: 'bot',
        text: with1A.length ? `Found ${with1A.length} trains with AC First Class:` : 'No trains with AC First Class on this route.',
        trains: with1A.slice(0, 3),
      };
    }
    if (q.includes('tatkal')) {
      return { role: 'bot', text: 'Tatkal booking opens 24 hours before departure — 10:00 AM for AC classes (1A, 2A, 3A, CC) and 11:00 AM for non-AC (SL). Premium Tatkal has dynamic pricing and costs ~60% more than General quota.' };
    }
    if (q.includes('tip') || q.includes('advice') || q.includes('recommend')) {
      const sorted = [...trains].sort((a, b) => Math.min(...a.classes.map((c) => c.fare)) - Math.min(...b.classes.map((c) => c.fare)));
      return { role: 'bot', text: 'Here are my top recommendations based on value and availability:', trains: sorted.slice(0, 3) };
    }
    if (matched.length > 0) {
      return { role: 'bot', text: `Found ${matched.length} trains matching your query:`, trains: matched.slice(0, 3) };
    }
    return {
      role: 'bot',
      text: "I can help with train recommendations, fares, routes and travel tips. Try asking 'cheapest train from Delhi to Mumbai' or 'fastest train to Chennai'. You can also search directly.",
    };
  };

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = respond(text);
      setMessages((m) => [...m, reply]);
      setTyping(false);
    }, 700);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl gradient-rail flex items-center justify-center mx-auto shadow-soft mb-3">
          <Bot className="w-7 h-7 text-white" />
        </div>
        <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>AI Travel Assistant</h1>
        <p className="text-sm text-soft mt-1">Ask about trains, fares, routes and travel tips.</p>
      </div>

      <Card className="flex flex-col h-[60vh]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''} animate-fade`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                m.role === 'bot' ? 'gradient-rail' : 'surface'
              }`}>
                {m.role === 'bot' ? <Bot className="w-4 h-4 text-white" /> : <span className="text-xs font-bold" style={{ color: 'var(--text)' }}>You</span>}
              </div>
              <div className={`max-w-[80%] ${m.role === 'user' ? 'items-end' : ''}`}>
                <div className={`rounded-2xl px-3.5 py-2.5 text-sm ${
                  m.role === 'bot' ? 'surface-soft' : 'gradient-rail text-white'
                }`} style={m.role === 'bot' ? { color: 'var(--text)' } : undefined}>
                  {m.text}
                </div>
                {m.trains && m.trains.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {m.trains.map((t) => {
                      const minFare = Math.min(...t.classes.map((c) => c.fare));
                      return (
                        <button key={t.number} onClick={() => navigate(`/search?from=${t.source_code}&to=${t.dest_code}&date=${new Date().toISOString().split('T')[0]}`)}
                          className="w-full surface rounded-xl p-3 text-left hover:border-rail-400 transition block">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{t.number}</span>
                            <TrainTypeBadge type={t.type} />
                            <span className="ml-auto font-display font-bold text-rail-600 dark:text-rail-400">{formatINR(minFare)}</span>
                          </div>
                          <div className="text-xs text-soft truncate">{t.name}</div>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted">
                            <span className="flex items-center gap-1"><TrainFront className="w-3 h-3" /> {stationByCode(stations, t.source_code)?.code} → {stationByCode(stations, t.dest_code)?.code}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDuration(t.duration_min)}</span>
                            <span className="flex items-center gap-1"><Wallet className="w-3 h-3" /> from {formatINR(minFare)}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-2.5 animate-fade">
              <div className="w-8 h-8 rounded-lg gradient-rail flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="surface-soft rounded-2xl px-4 py-3 flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="w-2 h-2 rounded-full bg-rail-500 animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {messages.length <= 1 && (
          <div className="px-4 pb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)}
                className="px-3 py-1.5 rounded-full surface text-xs font-semibold text-soft hover:border-rail-400 transition flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-saffron-500" /> {s}
              </button>
            ))}
          </div>
        )}

        <div className="p-3 border-t border-app flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send(input)}
            placeholder="Ask about trains, fares, routes…"
            className="flex-1 surface rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-rail-500 focus:ring-2 focus:ring-rail-500/20"
            style={{ color: 'var(--text)' }}
          />
          <Button onClick={() => send(input)} disabled={!input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      <div className="mt-4 surface-soft rounded-xl p-3 flex items-start gap-2">
        <Lightbulb className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
        <p className="text-xs text-soft">
          The assistant uses the available train data to suggest cheapest, fastest and best options. Tap any suggested train to search and book.
        </p>
      </div>
    </div>
  );
}
