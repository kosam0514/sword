import React, { useRef, useEffect } from 'react';
import { LogEntry } from '../types';
import { ScrollText } from 'lucide-react';

interface LogViewerProps {
  logs: LogEntry[];
}

export const LogViewer: React.FC<LogViewerProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-[#1c1917] border-l-8 border-[#292524] w-full md:w-[400px] flex flex-col h-1/3 md:h-full overflow-hidden shadow-2xl z-20 relative">
       {/* Paper Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[url('https://www.transparenttextures.com/patterns/notebook.png')]"></div>
      
      <div className="p-6 bg-[#292524] border-b border-[#44403c] font-black text-amber-500/80 text-xl tracking-wide flex items-center gap-3 shadow-md z-10 shrink-0">
        <ScrollText size={24} />
        제작 일지
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-4 font-mono text-lg custom-scrollbar bg-[#1c1917]">
        {logs.length === 0 && (
          <div className="text-stone-600 text-center italic mt-10 text-xl">아직 기록이 없습니다...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className={`border-l-4 pl-4 py-3 transition-all animate-fade-in ${
            log.type === 'success' ? 'border-green-600 text-green-400 bg-green-900/10' :
            log.type === 'fail' ? 'border-orange-600 text-orange-400 bg-orange-900/10' :
            log.type === 'danger' ? 'border-red-700 text-red-400 bg-red-900/20 font-bold' :
            'border-stone-500 text-stone-400 bg-stone-900/20'
          }`}>
            <div className="opacity-40 text-sm mb-1 font-sans text-stone-500">
              {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
            </div>
            <div className="leading-relaxed break-keep font-serif">{log.message}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};