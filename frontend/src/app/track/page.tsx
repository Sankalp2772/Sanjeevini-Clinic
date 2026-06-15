"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

type Token = {
  id: number;
  tokenNumber: number;
  session: "MORNING" | "EVENING";
  status: "PENDING" | "CALLED" | "COMPLETED" | "NO_SHOW";
  appointment: {
    patient: {
      fullName: string;
      mobileNumber: string;
    }
  }
};

export default function PatientTrackingView() {
  const [mobileNumber, setMobileNumber] = useState("");
  const [tokens, setTokens] = useState<Token[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const myTokens = tokens.filter(t => t.appointment.patient.mobileNumber === mobileNumber);
  const currentTokenCalled = tokens.find(t => t.status === "CALLED");

  return (
    <div className="min-h-screen bg-deep-navy text-cream flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-sage-green font-serif text-xl font-semibold mb-2">Sanjeevini Clinic</div>
          <h1 className="font-serif text-3xl font-bold">Track Your Visit</h1>
          <p className="text-text-muted mt-2 text-sm">Enter your mobile number to check your queue status.</p>
        </div>

        {!hasSearched || myTokens.length === 0 ? (
          <form onSubmit={handleSearch} className="glass-card p-6">
            <input 
              type="tel" 
              required
              placeholder="Mobile Number" 
              className="form-input mb-4"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
            />
            <button type="submit" className="btn-primary w-full h-12">Track Status</button>
            
            {hasSearched && myTokens.length === 0 && (
              <div className="mt-4 text-center text-sm text-red-400">
                No active token found for this number today.
              </div>
            )}
          </form>
        ) : (
          <div className="space-y-6">
            {myTokens.map(token => {
              const pendingBeforeMe = tokens.filter(
                t => t.session === token.session && 
                t.status === "PENDING" && 
                t.tokenNumber < token.tokenNumber
              ).length;
              
              const estimatedWaitMin = pendingBeforeMe * 10; // 10 min avg consultation

              return (
                <div key={token.id} className="glass-card overflow-hidden">
                  <div className={`p-6 text-center ${token.status === 'CALLED' ? 'bg-gold/10' : ''}`}>
                    <div className="eyebrow justify-center mb-2">YOUR TOKEN</div>
                    <div className={`font-mono text-6xl font-bold mb-2 ${token.status === 'CALLED' ? 'text-gold' : 'text-cream'}`}>
                      #{token.tokenNumber}
                    </div>
                    <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-cream uppercase tracking-widest">
                      {token.status.replace("_", " ")}
                    </div>
                  </div>

                  <div className="bg-white/5 p-6 border-t border-white/5 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Currently Serving</div>
                      <div className="font-mono text-xl text-sage-light">
                        {currentTokenCalled && currentTokenCalled.session === token.session 
                          ? `#${currentTokenCalled.tokenNumber}` 
                          : "--"}
                      </div>
                    </div>
                    
                    {token.status === "PENDING" && (
                      <div>
                        <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Estimated Wait</div>
                        <div className="text-xl text-cream">~{estimatedWaitMin} min</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <button 
              onClick={() => { setHasSearched(false); setMobileNumber(""); }}
              className="btn-ghost w-full"
            >
              Check Another Number
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
