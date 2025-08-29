"use client";

import { useState } from "react";

export default function HomePage() {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);


  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      alert("Please enter a valid email");
      return;
    }
    setLoading(true);
    setDevCode(null);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Failed");
      if (data.devCode) setDevCode(data.devCode); 
    setStep("otp");
    }catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP submit
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      alert("Enter a 6 digit code");
      return;
    }
    setLoading(true);
    try {
      const requestData = { email, code: otp };
      console.log("[DEBUG] Submitting OTP:", requestData);
      
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      
      console.log("[DEBUG] Response status:", res.status);
      console.log("[DEBUG] Response headers:", Object.fromEntries(res.headers.entries()));
      
      const responseText = await res.text();
      console.log("[DEBUG] Raw response:", responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("[DEBUG] Failed to parse JSON:", parseError);
        throw new Error("Invalid response from server");
      }
      
      console.log("[DEBUG] Parsed response data:", data);
      
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      
      if (!data.ok) {
        throw new Error(data.error || "Verification failed");
      }
      
      console.log("[DEBUG] Redirecting to:", data.redirect || "/hello");
    
      setTimeout(() => {
        window.location.replace(data.redirect || "/hello");
      }, 100);
      
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error("[DEBUG] Error in OTP submit:", err);
        alert(err.message || "Failed to verify code. Please try again.");
      } else {
        console.error("[DEBUG] Unknown error:", err);
        alert("Failed to verify code. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
        {step === "email" && (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Sign In</h1>
              <p className="text-gray-600">Enter your email to continue</p>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                Email Address
              </label>
            <input
                id="email"
              type="email"
                placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
                className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 text-lg transition-all duration-200"
              required
            />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </span>
              ) : (
                "Continue"
              )}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Verify Your Email</h1>
              <p className="text-gray-600">We have sent a 6-digit code to {email}</p>
            </div>

            {}
            {devCode && (
              <div className="p-4 text-sm rounded-lg bg-yellow-50 border-2 border-yellow-300 text-yellow-800">
                <div className="font-semibold mb-1">🔧 Development Mode</div>
                <div>Your verification code is: <span className="font-mono font-bold text-lg bg-yellow-200 px-2 py-1 rounded">{devCode}</span></div>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="otp" className="block text-sm font-semibold text-gray-700">
                Verification Code
              </label>
            <input
                id="otp"
              type="text"
                placeholder="Enter 6-digit code"
              value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="w-full p-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 placeholder-gray-500 text-center text-2xl tracking-widest font-mono transition-all duration-200"
              maxLength={6}
              required
            />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </span>
              ) : (
                "Verify Code"
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
