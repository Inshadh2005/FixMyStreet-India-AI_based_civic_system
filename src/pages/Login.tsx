import React, { useState } from "react";
import { useApp } from "../store/AppContext";
import { TRANSLATIONS } from "../utils/translations";
import { Phone, CheckCircle, ShieldCheck, Mail, Users } from "lucide-react";

export default function Login() {
  const { login, language } = useApp();
  const t = TRANSLATIONS[language];

  const [role, setRole] = useState<"citizen" | "authority">("citizen");
  const [displayName, setDisplayName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"initial" | "phone" | "otp">("initial");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await login(role, displayName || undefined, phoneNumber || undefined);
    } catch (err) {
      alert("Simulated Google Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOTP = () => {
    if (phoneNumber.length < 10) {
      alert("Please enter a valid 10-digit Indian phone number");
      return;
    }
    setStep("otp");
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 6) {
      alert("Please enter the 6-digit OTP code");
      return;
    }
    setIsLoading(true);
    try {
      await login(role, displayName || undefined, phoneNumber);
    } catch (err) {
      alert("Invalid OTP");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      id="login-page-container"
      className="min-h-screen bg-slate-50 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-md animate-fade-in">
        {/* Flag saffron/green accent bars */}
        <div className="flex h-1.5 w-full rounded-t-full overflow-hidden -mt-8 -mx-8 mb-8">
          <div className="bg-orange-500 w-1/3" />
          <div className="bg-white w-1/3" />
          <div className="bg-green-500 w-1/3" />
        </div>

        {/* Logo & Slogans */}
        <div className="text-center mb-8" id="login-logo-header">
          <span className="text-5xl" role="img" aria-label="construct">🏗️</span>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight mt-3">
            {t.appName}
          </h1>
          <p className="text-xs font-semibold text-orange-600 tracking-wider uppercase mt-1">
            {t.tagline}
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex bg-gray-100 rounded-2xl p-1 mb-6" id="role-selector-tab">
          <button
            onClick={() => setRole("citizen")}
            id="role-citizen-tab"
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              role === "citizen"
                ? "bg-white text-gray-800 shadow-sm"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <Users size={15} />
            Citizen Login
          </button>
          <button
            onClick={() => {
              setRole("authority");
              // default helper name for authority login
              setDisplayName("BBMP Ward 42 Office");
            }}
            id="role-authority-tab"
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              role === "authority"
                ? "bg-orange-500 text-white shadow-md shadow-orange-100"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <ShieldCheck size={15} />
            Authority Desk
          </button>
        </div>

        {step === "initial" && (
          <div className="space-y-4 animate-fade-in" id="login-form-initial">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Full Name / Department Name
              </label>
              <input
                type="text"
                id="login-name-input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={role === "authority" ? "e.g. BBMP Ward 42 Office" : "Enter your name"}
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:border-orange-500 outline-none text-sm transition-all bg-gray-50"
              />
            </div>

            {/* Google Login button */}
            <button
              onClick={handleGoogleLogin}
              id="google-login-btn"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3.5 border-2 border-gray-150 rounded-2xl hover:bg-gray-50 transition font-bold text-gray-700 text-sm active:scale-95 disabled:opacity-50"
            >
              <Mail size={16} className="text-red-500" />
              <span>Continue with Google Login</span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 py-1">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">or</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Phone OTP Login button */}
            <button
              onClick={() => setStep("phone")}
              id="phone-login-trigger"
              className="w-full flex items-center justify-center gap-3 px-4 py-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-bold text-sm shadow-md shadow-orange-100 transition active:scale-95"
            >
              <Phone size={16} />
              <span>Sign In with Phone OTP</span>
            </button>
          </div>
        )}

        {step === "phone" && (
          <div className="space-y-4 animate-fade-in" id="login-form-phone">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Mobile Number
              </label>
              <div className="flex items-center gap-2 border border-gray-200 rounded-2xl px-4 py-3 bg-gray-50 focus-within:border-orange-500 transition-all">
                <span className="text-gray-500 text-sm font-bold border-r border-gray-200 pr-2">+91</span>
                <input
                  type="tel"
                  id="phone-number-input"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 10-digit number"
                  className="flex-1 bg-transparent outline-none text-sm"
                  maxLength={10}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStep("initial")}
                id="phone-back-btn"
                className="px-4 py-3.5 border border-gray-200 text-gray-500 rounded-2xl text-xs font-bold hover:bg-gray-50 transition"
              >
                Back
              </button>
              <button
                onClick={handleSendOTP}
                id="send-otp-btn"
                disabled={phoneNumber.length !== 10}
                className="flex-1 py-3.5 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-200 text-white rounded-2xl font-bold text-sm shadow-md transition disabled:shadow-none active:scale-95"
              >
                Send 6-Digit OTP
              </button>
            </div>
          </div>
        )}

        {step === "otp" && (
          <div className="space-y-4 animate-fade-in" id="login-form-otp">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Enter OTP Sent to +91 {phoneNumber}
              </label>
              <input
                type="text"
                id="otp-digits-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full px-4 py-4 border border-gray-200 rounded-2xl focus:border-orange-500 outline-none text-center text-3xl font-black tracking-[0.5em] bg-gray-50"
                maxLength={6}
              />
              <p className="text-center text-[10px] text-gray-400 font-bold mt-2">
                Simulated Test OTP: Any 6 digits
              </p>
            </div>

            <button
              onClick={handleVerifyOTP}
              id="verify-otp-btn"
              disabled={otp.length !== 6 || isLoading}
              className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-200 text-white rounded-2xl font-bold text-sm shadow-md transition active:scale-95 flex items-center justify-center gap-2"
            >
              <CheckCircle size={16} />
              <span>{isLoading ? "Verifying..." : "Verify & Log In"}</span>
            </button>
          </div>
        )}

        {/* Footer info */}
        <p className="text-center text-[11px] text-gray-400 font-medium mt-6 leading-relaxed">
          Secured by Zero-Trust Citizen Identity Protocols. By signing in, you agree to Indian Municipal Transparency Rules.
        </p>
      </div>
    </div>
  );
}
