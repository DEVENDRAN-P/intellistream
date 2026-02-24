import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Send, Sparkles, RefreshCw, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ChatMessage } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface ChatSectionProps {
  messages: ChatMessage[];
  isThinking: boolean;
  onSendMessage: (message: string) => void;
  onClearChat: () => void;
}

const suggestedPrompts = [
  'Summarize last 5 minutes',
  'List unresolved alerts',
  'Predict next 10 minutes',
  'What caused the spike?',
];

const ThinkingIndicator = () => (
  <div className="flex items-center gap-1.5 py-2">
    <span
      className="w-2 h-2 rounded-full bg-cyan-400 animate-thinking-dot"
      style={{ animationDelay: '0s' }}
    />
    <span
      className="w-2 h-2 rounded-full bg-cyan-400 animate-thinking-dot"
      style={{ animationDelay: '0.2s' }}
    />
    <span
      className="w-2 h-2 rounded-full bg-cyan-400 animate-thinking-dot"
      style={{ animationDelay: '0.4s' }}
    />
  </div>
);

export const ChatSection = ({ messages, isThinking, onSendMessage, onClearChat }: ChatSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');
  const isInitialMount = useRef(true);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'top 55%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);
    
    return () => ctx.revert();
  }, []);
  
  // Scroll to bottom when new messages arrive (but not on initial mount)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isThinking) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };
  
  const handlePromptClick = (prompt: string) => {
    if (!isThinking) {
      onSendMessage(prompt);
    }
  };
  
  return (
    <section
      ref={sectionRef}
      className="relative px-4 sm:px-6 lg:px-8 py-8 md:py-12"
    >
      <div className="max-w-3xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-6">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-white mb-2">
            Ask the Stream
          </h2>
          <p className="text-gray-400 text-sm">
            Query the live knowledge base with natural language
          </p>
        </div>
        
        {/* Chat card */}
        <div
          ref={cardRef}
          className="glass-card rounded-2xl overflow-hidden glow-cyan"
        >
          {/* Card header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span className="font-display font-medium text-white">IntelliStream Assistant</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClearChat}
              className="text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/10"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Messages */}
          <div className="h-96 overflow-y-auto scrollbar-thin p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`
                  flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}
                  animate-fade-in-up
                `}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div
                  className={`
                    max-w-[85%] rounded-2xl px-4 py-3
                    ${message.role === 'user'
                      ? 'bg-cyan-500/10 border border-cyan-500/30 text-white'
                      : 'bg-navy-100/50 border-l-2 border-cyan-400 text-gray-200'
                    }
                  `}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                  
                  {/* Citations */}
                  {message.citations && message.citations.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-cyan-500/10">
                      <div className="flex items-center gap-1 mb-2">
                        <FileText className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-500">Sources</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {message.citations.map((citation, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-1 rounded-md bg-navy-200/50 text-gray-400 font-mono"
                          >
                            {citation.source} • {citation.timestamp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-2 text-right">
                    <span className="text-xs text-gray-500 font-mono">
                      {message.timestamp.toTimeString().split(' ')[0].slice(0, 5)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Thinking indicator */}
            {isThinking && (
              <div className="flex justify-start">
                <div className="bg-navy-100/50 rounded-2xl px-4 py-2">
                  <ThinkingIndicator />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
          
          {/* Suggested prompts */}
          {messages.length < 3 && (
            <div className="px-4 py-3 border-t border-cyan-500/10">
              <p className="text-xs text-gray-500 mb-2">Suggested prompts:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handlePromptClick(prompt)}
                    disabled={isThinking}
                    className="text-xs px-3 py-1.5 rounded-full bg-navy-200/50 text-gray-400 hover:bg-cyan-500/10 hover:text-cyan-400 transition-colors disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-cyan-500/10"
          >
            <div className="flex items-center gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type a question about the last 10 minutes..."
                disabled={isThinking}
                className="flex-1 bg-navy-200/50 border-cyan-500/20 text-white placeholder:text-gray-500 focus:border-cyan-400 focus:ring-cyan-400/20"
              />
              <Button
                type="submit"
                disabled={!inputValue.trim() || isThinking}
                className="bg-cyan-500 hover:bg-cyan-400 text-navy-500 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
