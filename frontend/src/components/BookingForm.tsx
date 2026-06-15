"use client";

import { useState } from "react";
import { format } from "date-fns";

export default function BookingForm({ onBookingSuccess }: { onBookingSuccess: () => void }) {
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    mobileNumber: "",
    gender: "Male",
    date: format(new Date(), "yyyy-MM-dd"),
    session: "MORNING",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenderChange = (gender: string) => {
    setFormData({ ...formData, gender });
  };

  const handleSessionChange = (session: string) => {
    setFormData({ ...formData, session });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}//api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to book appointment");
      }

      setSuccess(true);
      onBookingSuccess();
      setFormData({
        fullName: "",
        age: "",
        mobileNumber: "",
        gender: "Male",
        date: format(new Date(), "yyyy-MM-dd"),
        session: "MORNING",
      });
    } catch (err) {
      setError("An error occurred while booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="eyebrow mb-6">BOOK YOUR SLOT</div>
      <h2 className="font-serif font-semibold text-[40px] text-cream mb-8">
        Skip the wait. Arrive on time.
      </h2>

      {success && (
        <div className="mb-6 p-4 rounded-lg bg-sage-green/20 border border-sage-green text-sage-green">
          Booking requested successfully! The receptionist will approve and send your token via SMS/WhatsApp.
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500 text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={formData.fullName}
          onChange={handleChange}
          className="form-input"
        />

        <div className="grid grid-cols-2 gap-4">
          <input
            required
            type="number"
            name="age"
            placeholder="Age"
            min="0"
            max="120"
            value={formData.age}
            onChange={handleChange}
            className="form-input"
          />
          <input
            required
            type="tel"
            name="mobileNumber"
            placeholder="Mobile Number (10 digits)"
            pattern="[0-9]{10}"
            value={formData.mobileNumber}
            onChange={handleChange}
            className="form-input"
          />
        </div>

        <div className="flex gap-2">
          {["Male", "Female", "Other"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleGenderChange(g)}
              className={`flex-1 py-2 rounded-full border text-sm transition-colors ${
                formData.gender === g
                  ? "bg-sage-green text-cream border-sage-green"
                  : "bg-transparent text-text-muted border-white/10 hover:bg-white/5"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <input
          required
          type="date"
          name="date"
          value={formData.date}
          min={format(new Date(), "yyyy-MM-dd")}
          onChange={handleChange}
          className="form-input"
          style={{ colorScheme: "dark" }}
        />

        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => handleSessionChange("MORNING")}
            className={`cursor-pointer p-4 rounded-xl border transition-colors ${
              formData.session === "MORNING"
                ? "border-sage-green bg-sage-green/10"
                : "border-white/10 bg-glass-white hover:bg-white/10"
            }`}
          >
            <div className="font-medium text-cream mb-1">Morning Session</div>
            <div className="text-xs text-text-muted mb-2">10:00 AM – 1:30 PM</div>
            <div className="text-sage-green font-mono text-xs font-semibold">21 slots available</div>
          </div>
          <div
            onClick={() => handleSessionChange("EVENING")}
            className={`cursor-pointer p-4 rounded-xl border transition-colors ${
              formData.session === "EVENING"
                ? "border-sage-green bg-sage-green/10"
                : "border-white/10 bg-glass-white hover:bg-white/10"
            }`}
          >
            <div className="font-medium text-cream mb-1">Evening Session</div>
            <div className="text-xs text-text-muted mb-2">6:00 PM – 9:30 PM</div>
            <div className="text-sage-green font-mono text-xs font-semibold">18 slots available</div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary h-[52px] mt-4 flex justify-center items-center font-semibold text-[15px]"
        >
          {loading ? "Requesting..." : "Request Appointment →"}
        </button>
        <div className="text-[12px] text-text-muted text-center mt-2">
          You'll receive your token number via WhatsApp within minutes.
        </div>
      </form>
    </div>
  );
}
