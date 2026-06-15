"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { motion } from "framer-motion";

type Token = {
  id: number;
  tokenNumber: number;
  session: "MORNING" | "EVENING";
  status: "PENDING" | "CALLED" | "COMPLETED" | "NO_SHOW";
};

export default function TokenVisualizer() {
  const [tokens, setTokens] = useState<Token[]>([]);

  const fetchQueue = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}//api/queue");
      if (res.ok) {
        const data = await res.json();
        setTokens(data);
      }
    } catch (err) {
      console.error("Failed to fetch queue", err);
    }
  };

  useEffect(() => {
    fetchQueue();

    const socket = io(`${process.env.NEXT_PUBLIC_API_URL || `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/"}`);

    socket.on("queueUpdate", () => {
      fetchQueue();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const morningTokens = tokens.filter((t) => t.session === "MORNING");
  const eveningTokens = tokens.filter((t) => t.session === "EVENING");

  const renderGrid = (sessionTokens: Token[], totalSlots: number = 21) => {
    const grid = [];
    for (let i = 1; i <= totalSlots; i++) {
      const token = sessionTokens.find((t) => t.tokenNumber === i);
      grid.push(
        <div
          key={i}
          className={`w-[44px] h-[44px] rounded-lg flex items-center justify-center font-mono text-xs transition-all ${
            !token
              ? "bg-glass-white text-text-muted border border-dashed border-white/20"
              : token.status === "PENDING"
              ? "bg-sage-green text-white"
              : token.status === "CALLED"
              ? "bg-gold text-deep-navy shadow-[0_0_15px_rgba(201,168,76,0.5)] scale-105"
              : token.status === "COMPLETED"
              ? "bg-white/10 text-white/50"
              : "bg-red-500/20 text-red-500 line-through"
          }`}
        >
          {token?.status === "CALLED" ? (
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              {i}
            </motion.div>
          ) : (
            i
          )}
        </div>
      );
    }
    return <div className="grid grid-cols-7 gap-2">{grid}</div>;
  };

  return (
    <div className="w-full">
      <h3 className="font-serif font-semibold text-[28px] text-cream mb-6">Today's Queue</h3>

      <div className="space-y-8">
        <div>
          <div className="text-sm font-medium text-cream mb-3 flex justify-between">
            <span>Morning Session</span>
            <span className="text-text-muted">{morningTokens.length}/21 booked</span>
          </div>
          {renderGrid(morningTokens, 21)}
          
          <div className="mt-4">
            <div className="w-full h-[6px] bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-sage-green rounded-full transition-all" 
                style={{ width: `${(morningTokens.length / 21) * 100}%` }}
              />
            </div>
            <div className="text-[13px] text-sage-green mt-2">
              {21 - morningTokens.length} slots remaining
            </div>
          </div>
        </div>

        <div>
          <div className="text-sm font-medium text-cream mb-3 flex justify-between">
            <span>Evening Session</span>
            <span className="text-text-muted">{eveningTokens.length}/18 booked</span>
          </div>
          {renderGrid(eveningTokens, 18)}
          
          <div className="mt-4">
            <div className="w-full h-[6px] bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-sage-green rounded-full transition-all" 
                style={{ width: `${(eveningTokens.length / 18) * 100}%` }}
              />
            </div>
            <div className="text-[13px] text-sage-green mt-2">
              {18 - eveningTokens.length} slots remaining
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
