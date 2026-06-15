"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { format } from "date-fns";

type Token = {
  id: number;
  tokenNumber: number;
  session: "MORNING" | "EVENING";
  status: "PENDING" | "CALLED" | "COMPLETED" | "NO_SHOW";
  appointment: {
    patient: {
      fullName: string;
      age: number;
      gender: string;
    }
  }
};

export default function DoctorDashboard() {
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

  const updateTokenStatus = async (id: number, status: string) => {
    try {
      await fetch(`http://localhost:4000/api/tokens/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const currentSession = new Date().getHours() < 15 ? "MORNING" : "EVENING";
  const activeTokens = tokens.filter(t => t.session === currentSession && (t.status === "PENDING" || t.status === "CALLED"));
  
  const currentToken = activeTokens.find(t => t.status === "CALLED");
  const nextToken = activeTokens.find(t => t.status === "PENDING");

  const handleCallNext = () => {
    if (currentToken) {
      // Mark current as completed first
      updateTokenStatus(currentToken.id, "COMPLETED");
    }
    if (nextToken) {
      updateTokenStatus(nextToken.id, "CALLED");
    }
  };

  return (
    <div className="min-h-screen bg-deep-navy text-cream p-8">
      <div className="container mx-auto max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-serif text-3xl font-bold">Doctor Dashboard</h1>
          <div className="text-text-muted text-sm">{format(new Date(), "dd MMM yyyy")} • {currentSession} Session</div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Current Patient */}
          <div className="glass-card p-8 border-gold">
            <div className="eyebrow mb-4">CURRENT PATIENT</div>
            {currentToken ? (
              <div>
                <div className="text-[64px] font-mono font-bold text-gold leading-none mb-4">
                  #{currentToken.tokenNumber}
                </div>
                <div className="font-medium text-xl mb-2">{currentToken.appointment.patient.fullName}</div>
                <div className="text-text-muted">
                  {currentToken.appointment.patient.age} yrs • {currentToken.appointment.patient.gender}
                </div>
              </div>
            ) : (
              <div className="text-text-muted text-lg mt-8">No active patient.</div>
            )}
          </div>

          {/* Controls */}
          <div className="glass-card p-8 flex flex-col justify-center gap-4">
            <button 
              onClick={handleCallNext}
              disabled={!nextToken && !currentToken}
              className="btn-primary h-16 text-lg w-full flex items-center justify-center disabled:opacity-50"
            >
              Call Next Patient
            </button>

            {currentToken && (
              <button 
                onClick={() => updateTokenStatus(currentToken.id, "COMPLETED")}
                className="btn-ghost h-16 text-lg w-full"
              >
                Complete Consultation
              </button>
            )}

            <div className="grid grid-cols-2 gap-4 mt-4">
              <button className="bg-white/5 border border-white/10 rounded-lg p-4 text-text-muted hover:bg-white/10 transition-colors">
                Pause Queue
              </button>
              <button className="bg-white/5 border border-white/10 rounded-lg p-4 text-text-muted hover:bg-white/10 transition-colors">
                Resume Queue
              </button>
            </div>
          </div>
        </div>

        {/* Up Next */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-medium mb-4 text-sage-green">Up Next</h2>
          {activeTokens.filter(t => t.status === "PENDING").length === 0 ? (
            <div className="text-text-muted">Queue is empty.</div>
          ) : (
            <div className="space-y-3">
              {activeTokens.filter(t => t.status === "PENDING").slice(0, 5).map(t => (
                <div key={t.id} className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="font-mono text-xl text-sage-light font-semibold w-12">#{t.tokenNumber}</div>
                    <div>
                      <div className="font-medium">{t.appointment.patient.fullName}</div>
                      <div className="text-sm text-text-muted">{t.appointment.patient.age} yrs</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
