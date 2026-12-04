import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../store/AppContext";
import { TRANSLATIONS } from "../utils/translations";
import { IssueCategory, IssueSeverity, ReportLocation, AIClassification } from "../types";
import { classifyImageWithAI, submitReport } from "../services/api";
import { getCategoryEmoji, getCategoryLabel } from "../utils/helpers";
import LocationPicker from "../components/maps/LocationPicker";
import Spinner from "../components/common/Spinner";
import { Camera, Sparkles, X, ChevronRight, AlertTriangle, ArrowRight, CornerDownRight } from "lucide-react";

export default function NewReport() {
  const navigate = useNavigate();
  const { user, language, refreshUser } = useApp();
  const t = TRANSLATIONS[language];

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: Photo, 2: AI Loading, 3: Details, 4: Pin Map
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory | "">("" as any);
  const [severity, setSeverity] = useState<IssueSeverity>(IssueSeverity.MEDIUM);
  const [anonymous, setAnonymous] = useState(false);
  const [location, setLocation] = useState<ReportLocation | null>(null);
  const [aiResult, setAiResult] = useState<AIClassification | null>(null);

  // Read selected file, compress, and run AI analysis
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();

    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setImagePreview(base64);
      setImageBase64(base64);

      // Advance to AI Loading step
      setStep(2);

      try {
        const aiResponse = await classifyImageWithAI(base64);
        setAiResult(aiResponse);
        
        // Pre-fill form fields
        setTitle(aiResponse.suggestedTitle || "");
        setDescription(aiResponse.suggestedDescription || "");
        setCategory(aiResponse.category as IssueCategory);
        setSeverity(aiResponse.severityEstimate as IssueSeverity || IssueSeverity.MEDIUM);
        
        // Go to Form details step
        setStep(3);
      } catch (err) {
        console.error("AI analysis failed: ", err);
        // Fallback to manual form entry if AI route fails or has no key
        setStep(3);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleStep3Next = () => {
    if (!title.trim()) {
      alert("Please provide a title");
      return;
    }
    if (!category) {
      alert("Please select an issue category");
      return;
    }
    setStep(4);
  };

  const handleFinalSubmit = async () => {
    if (!user) return;
    if (!location) {
      alert("Please pick or select a location coordinates");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitReport({
        title,
        description,
        category: category as IssueCategory,
        severity,
        location,
        anonymous,
        reporterId: user.uid,
        reporterName: user.displayName,
        reporterPhoto: user.photoURL,
        image: imageBase64,
        aiClassification: aiResult,
      });

      await refreshUser(); // reload score points
      alert(t.welcomeText + " \\nReport Submitted Successfully!");
      navigate(`/report/${res.report.id}`);
    } catch (err) {
      console.error(err);
      alert("Submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setImagePreview(null);
    setImageBase64("");
    setTitle("");
    setDescription("");
    setCategory("" as any);
    setSeverity(IssueSeverity.MEDIUM);
    setStep(1);
    setAiResult(null);
    setLocation(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-28" id="new-report- wizard">
      {/* Wizard Header Progress Indicator */}
      <div className="sticky top-0 bg-white border-b border-gray-150 z-40 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          {["Photo", "Form Info", "Pin Map"].map((label, idx) => {
            const stepNum = idx + 1;
            const isCurrent = step === stepNum || (step === 2 && stepNum === 1);
            const isCompleted = step > stepNum && step !== 2;
            
            return (
              <div key={idx} className="flex items-center">
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                      isCompleted 
                        ? "bg-green-500 text-white" 
                        : isCurrent 
                        ? "bg-orange-500 text-white ring-4 ring-orange-100" 
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {isCompleted ? "✓" : stepNum}
                  </div>
                  <span className={`text-[10px] font-bold tracking-tight uppercase ${
                    isCurrent ? "text-orange-500" : isCompleted ? "text-green-600" : "text-gray-400"
                  }`}>
                    {label}
                  </span>
                </div>
                {idx < 2 && (
                  <ChevronRight size={14} className="mx-2 text-gray-300 stroke-[3]" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {/* STEP 1: CAPTURE/SELECT IMAGE */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in" id="step-photo-capture">
            <div className="text-center py-6">
              <span className="text-5xl" role="img" aria-label="camera">📸</span>
              <h2 className="text-lg font-black text-gray-800 tracking-tight mt-2">
                {t.report} an Infrastructure Issue
              </h2>
              <p className="text-xs text-gray-400 font-semibold mt-1">
                Take a photo of a pothole, piling garbage, or broken streetlights
              </p>
            </div>

            {/* Clickable Card Camera Trigger */}
            <div
              onClick={() => fileInputRef.current?.click()}
              id="camera-card-trigger"
              className="border-3 border-dashed border-orange-200 hover:border-orange-400 rounded-3xl bg-orange-50/30 hover:bg-orange-50/60 p-10 text-center cursor-pointer transition-all duration-300"
            >
              <Camera size={44} className="mx-auto text-orange-500 stroke-[2.5] mb-2" />
              <p className="font-bold text-gray-700 text-sm">Tap to Open Camera / Gallery</p>
              <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase tracking-wider">
                Supports JPG, PNG up to 10MB
              </p>
            </div>

            {/* Native system camera hook */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        )}

        {/* STEP 2: AI PULSING LOADING */}
        {step === 2 && (
          <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-6 shadow-sm py-20 animate-fade-in" id="step-ai-loader">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 bg-purple-500 rounded-full animate-ping opacity-25" />
              <div className="relative bg-purple-600 rounded-full w-20 h-20 flex items-center justify-center shadow-lg shadow-purple-100">
                <Sparkles size={36} className="text-white animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-black text-gray-800 tracking-tight">
                {t.aiAnalyzing}
              </h2>
              <p className="text-xs text-gray-400 font-semibold max-w-xs mx-auto leading-relaxed">
                Gemini Vision is inspecting structural defects, auto-categorizing category type, and estimating public safety risks...
              </p>
            </div>

            <Spinner size="md" className="pt-4" />
          </div>
        )}

        {/* STEP 3: MANUALLY EDITABLE FORM */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in" id="step-form-details">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-gray-800 tracking-tight">
                📝 Complaint Specifications
              </h2>
              <button
                onClick={resetForm}
                className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <X size={14} /> Clear Photo
              </button>
            </div>

            {/* AI Suggestion Banner alert */}
            {aiResult && (
              <div className="bg-purple-50 border border-purple-100 p-4 rounded-2xl flex gap-3 shadow-inner">
                <Sparkles className="text-purple-600 shrink-0 mt-0.5 animate-pulse" size={18} />
                <div>
                  <h4 className="font-extrabold text-purple-900 text-xs tracking-tight">
                    {t.aiSuggestion}
                  </h4>
                  <p className="text-[11px] text-purple-700 font-semibold leading-relaxed mt-0.5">
                    Category: <span className="capitalize font-black">{aiResult.category}</span>
                    {aiResult.confidence && ` (${Math.round(aiResult.confidence * 100)}% Confidence)`}
                  </p>
                  {aiResult.severityReason && (
                    <p className="text-[10px] text-purple-600/80 leading-relaxed font-semibold italic mt-1">
                      Reason: "{aiResult.severityReason}"
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Display thumbnail */}
            {imagePreview && (
              <div className="relative rounded-2xl overflow-hidden h-40 border border-gray-200">
                <img src={imagePreview} className="w-full h-full object-cover" alt="issue-preview" referrerPolicy="no-referrer" />
              </div>
            )}

            {/* Title field */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Title *
              </label>
              <input
                type="text"
                id="form-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Broken pothole at Indiranagar 100ft road"
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:border-orange-500 outline-none text-sm transition bg-white font-semibold"
              />
            </div>

            {/* Category Grid Selection */}
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                {t.category} *
              </label>
              <div className="grid grid-cols-4 gap-2">
                {Object.values(IssueCategory).map((cat) => {
                  const isSelected = category === cat;
                  const label = getCategoryLabel(cat);
                  const emoji = getCategoryEmoji(cat);

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`p-3 rounded-2xl text-center border transition-all flex flex-col items-center justify-center ${
                        isSelected
                          ? "bg-orange-50 border-orange-500 text-orange-900 font-black scale-105"
                          : "bg-white border-gray-150 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-2xl mb-1">{emoji}</span>
                      <span className="text-[9px] font-bold tracking-tight uppercase line-clamp-1">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity selection */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                {t.severity}
              </label>
              <div className="flex gap-2">
                {Object.values(IssueSeverity).map((sev) => {
                  const isSelected = severity === sev;
                  
                  const colors: Record<IssueSeverity, { bg: string; text: string; activeBg: string }> = {
                    [IssueSeverity.LOW]: { bg: "bg-gray-100 text-gray-600 border-gray-200", text: "LOW", activeBg: "bg-green-500 text-white border-green-500" },
                    [IssueSeverity.MEDIUM]: { bg: "bg-gray-100 text-gray-600 border-gray-200", text: "MED", activeBg: "bg-amber-500 text-white border-amber-500" },
                    [IssueSeverity.HIGH]: { bg: "bg-gray-100 text-gray-600 border-gray-200", text: "HIGH", activeBg: "bg-orange-500 text-white border-orange-500" },
                    [IssueSeverity.CRITICAL]: { bg: "bg-gray-100 text-gray-600 border-gray-200", text: "URGENT", activeBg: "bg-red-500 text-white border-red-500" },
                  };

                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverity(sev)}
                      className={`flex-1 py-2.5 rounded-xl border text-xs font-black tracking-wider transition-all ${
                        isSelected ? colors[sev].activeBg : colors[sev].bg
                      }`}
                    >
                      {colors[sev].text}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description Area */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                {t.description}
              </label>
              <textarea
                id="form-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide details that can help municipal workers resolve the issue faster..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:border-orange-500 outline-none text-sm transition bg-white resize-none font-medium leading-relaxed"
              />
            </div>

            {/* Anonymous switch toggle */}
            <label className="flex items-center gap-3 cursor-pointer py-1" id="anonymous-switch">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-orange-500 focus:ring-orange-500 focus:ring-offset-0 shrink-0"
              />
              <div>
                <span className="text-xs font-bold text-gray-700">{t.anonymous}</span>
                <p className="text-[10px] text-gray-400 font-semibold leading-none mt-0.5">
                  Your identity remains hidden from community dashboards.
                </p>
              </div>
            </label>

            {/* Advance to Location Button */}
            <button
              type="button"
              onClick={handleStep3Next}
              id="form-step3-next"
              className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-bold text-sm shadow-md shadow-orange-100 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Next: Pin Map Location</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* STEP 4: GEOLOCATION MAP PIN */}
        {step === 4 && (
          <div className="space-y-5 animate-fade-in" id="step-location-picker">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">
              📍 Pin Exact Coordinates
            </h2>
            <p className="text-xs text-gray-400 font-semibold leading-relaxed -mt-3">
              Drop a pin near the issue. Accurate mapping helps municipal officers locate and repair issues successfully.
            </p>

            {/* Location Picker Module */}
            <LocationPicker onLocationSelect={setLocation} />

            {/* Action Bottom Layout */}
            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-4 border border-gray-200 text-gray-500 rounded-2xl text-xs font-black tracking-wider hover:bg-gray-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={submitReport}
                disabled={!location || !location.lat}
                className="flex-1 py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-200 text-white rounded-2xl font-bold text-sm transition flex items-center justify-center gap-2"
              >
                🚀 Submit Complaint
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
