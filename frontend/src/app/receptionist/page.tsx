"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";

type Appointment = {
  id: number;
  date: string;
  session: "MORNING" | "EVENING";
  status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "CANCELLED";
  patient: {
    fullName: string;
    mobileNumber: string;
  };
  token?: {
    tokenNumber: number;
    status: string;
  };
};

export default function ReceptionistDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const fetchAppointments = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}//api/appointments");
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error("Failed to fetch appointments", err);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      await fetch(`http://localhost:4000/api/appointments/${id}/approve`, {
        method: "POST",
      });
      fetchAppointments();
    } catch (err) {
      console.error("Failed to approve", err);
    }
  };

  const pending = appointments.filter((a) => a.status === "PENDING_APPROVAL");
  const approved = appointments.filter((a) => a.status === "APPROVED");

  return (
    <div className="min-h-screen bg-deep-navy text-cream p-8">
      <div className="container mx-auto">
        <h1 className="font-serif text-3xl font-bold mb-8">Receptionist Dashboard</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pending Approvals */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4 text-sage-green">Pending Approvals</h2>
            {pending.length === 0 ? (
              <p className="text-text-muted">No pending requests.</p>
            ) : (
              <div className="space-y-4">
                {pending.map((app) => (
                  <div key={app.id} className="p-4 border border-white/10 rounded-lg bg-white/5 flex justify-between items-center">
                    <div>
                      <div className="font-medium text-[15px]">{app.patient.fullName}</div>
                      <div className="text-sm text-text-muted">
                        {app.patient.mobileNumber} • {format(new Date(app.date), "dd MMM yyyy")} ({app.session})
                      </div>
                    </div>
                    <button 
                      onClick={() => handleApprove(app.id)}
                      className="btn-primary py-2 px-4 text-xs"
                    >
                      Approve & Generate Token
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Today's Queue / Approved */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4 text-gold">Approved Appointments</h2>
            {approved.length === 0 ? (
              <p className="text-text-muted">No approved appointments yet.</p>
            ) : (
              <div className="space-y-4">
                {approved.map((app) => (
                  <div key={app.id} className="p-4 border border-white/10 rounded-lg bg-white/5 flex justify-between items-center">
                    <div>
                      <div className="font-medium text-[15px]">{app.patient.fullName}</div>
                      <div className="text-sm text-text-muted">
                        {app.patient.mobileNumber} • {format(new Date(app.date), "dd MMM yyyy")} ({app.session})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Token Number</div>
                      <div className="font-mono text-2xl text-gold font-bold">
                        {app.token ? app.token.tokenNumber : "N/A"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
