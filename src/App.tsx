import React, { useState, useEffect } from "react";
import { BOOK_LIST, Book, Hadith } from "./types";
import { HadithCard } from "./components/HadithCard";
import { AddHadithModal } from "./components/AddHadithModal";
import { EditHadithModal } from "./components/EditHadithModal";
import { AdminLogin } from "./components/AdminLogin";
import { 
  BookOpen, 
  Search, 
  Plus, 
  Moon, 
  Sun, 
  Home, 
  ArrowRight, 
  Sparkle, 
  Layers, 
  Clock, 
  Inbox, 
  CheckCircle, 
  ShieldCheck, 
  ChevronLeft,
  BookMarked,
  RotateCcw,
  Sparkles,
  User,
  Activity
} from "lucide-react";

// Beautiful book graphics specifications matching the uploaded app video
const BOOK_DESIGNS: Record<string, { bg: string; grad: string; accent: string; ripple: string }> = {
  bukhari: { 
    bg: "bg-emerald-800", 
    grad: "from-emerald-700 to-emerald-900", 
    accent: "bg-emerald-50 text-emerald-800",
    ripple: "bg-emerald-600/20"
  },
  muslim: { 
    bg: "bg-teal-700", 
    grad: "from-teal-600 to-teal-800", 
    accent: "bg-teal-50 text-teal-800",
    ripple: "bg-teal-600/20"
  },
  abudawud: { 
    bg: "bg-cyan-700", 
    grad: "from-cyan-600 to-cyan-850", 
    accent: "bg-cyan-50 text-cyan-800",
    ripple: "bg-cyan-500/20"
  },
  nasai: { 
    bg: "bg-blue-700", 
    grad: "from-blue-600 to-blue-800", 
    accent: "bg-blue-50 text-blue-800",
    ripple: "bg-blue-600/20"
  },
  tirmidhi: { 
    bg: "bg-indigo-700", 
    grad: "from-indigo-600 to-indigo-800", 
    accent: "bg-indigo-50 text-indigo-850",
    ripple: "bg-indigo-600/20"
  },
  ibnmajah: { 
    bg: "bg-violet-750", 
    grad: "from-violet-650 to-violet-800", 
    accent: "bg-violet-50 text-violet-800",
    ripple: "bg-violet-650/20"
  },
  ahmad: { 
    bg: "bg-purple-800", 
    grad: "from-purple-700 to-purple-900", 
    accent: "bg-purple-50 text-purple-850",
    ripple: "bg-purple-700/20"
  },
  darimi: { 
    bg: "bg-fuchsia-800", 
    grad: "from-fuchsia-700 to-fuchsia-900", 
    accent: "bg-fuchsia-50 text-fuchsia-850",
    ripple: "bg-fuchsia-700/20"
  },
  jami_saghir: { 
    bg: "bg-amber-700", 
    grad: "from-amber-600 to-amber-800", 
    accent: "bg-amber-50 text-amber-800",
    ripple: "bg-amber-600/20"
  },
};

export default function App() {
  // Theme state matching the top-bar sun/moon control from video
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("hadith_dark_mode") === "true";
  });

  // Admin and passcode authentication state
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem("hadith_is_admin") === "true";
  });
  const [adminPasscode, setAdminPasscode] = useState<string | null>(() => {
    return localStorage.getItem("hadith_admin_passcode");
  });

  // Hadiths catalog data loading
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [pendingHadiths, setPendingHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation / Filter State: "all" displays Catalog. A bookId (e.g. "bukhari") shows specific book Hadiths.
  const [activeBookId, setActiveBookId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Tab control: "approved" (Default public view) or "pending" (Review view for Admin)
  const [viewTab, setViewTab] = useState<"approved" | "pending">("approved");

  // Gemini AI Search capabilities state
  const [aiSearchText, setAiSearchText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState<Hadith[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);
  const [noApiKey, setNoApiKey] = useState(false);

  // Modals view controllers
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [hadithToEdit, setHadithToEdit] = useState<Hadith | null>(null);

  // Status popups
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sync dark mode class with HTML tag
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("hadith_dark_mode", "true");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("hadith_dark_mode", "false");
    }
  }, [darkMode]);

  // Initial fetch of Approved Hadiths
  useEffect(() => {
    fetchApprovedHadiths();
  }, []);

  // Fetch Pending submissions if authorized Admin
  useEffect(() => {
    if (isAdmin && adminPasscode) {
      fetchPendingHadiths();
    } else {
      setPendingHadiths([]);
      setViewTab("approved");
    }
  }, [isAdmin, adminPasscode]);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const fetchApprovedHadiths = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hadiths");
      const data = await res.json();
      if (data.success) {
        setHadiths(data.hadiths);
      }
    } catch (err) {
      console.error(err);
      showNotification("هەڵەیەک ڕوویدا لە کاتی بارکردنی فەرموودەکاندا", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingHadiths = async () => {
    if (!adminPasscode) return;
    try {
      const res = await fetch("/api/hadiths/pending", {
        headers: {
          "x-admin-passcode": adminPasscode,
        },
      });
      const data = await res.json();
      if (data.success) {
        setPendingHadiths(data.hadiths);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminLogin = (passcode: string) => {
    setIsAdmin(true);
    setAdminPasscode(passcode);
    localStorage.setItem("hadith_is_admin", "true");
    localStorage.setItem("hadith_admin_passcode", passcode);
    showNotification("بەسەرکەوتوویی وەک سەرپەرشتیار ناسێنرایت!");
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setAdminPasscode(null);
    localStorage.removeItem("hadith_is_admin");
    localStorage.removeItem("hadith_admin_passcode");
    setViewTab("approved");
    showNotification("لە دۆخی سەرپەرشتیار دەرچوویت.");
  };

  const handleAddSuccess = (message: string, newHadith: Hadith) => {
    showNotification(message);
    if (newHadith.status === "approved") {
      setHadiths((prev) => [newHadith, ...prev]);
    } else {
      if (isAdmin) {
        setPendingHadiths((prev) => [newHadith, ...prev]);
      }
    }
  };

  const handleEditClick = (hadith: Hadith) => {
    setHadithToEdit(hadith);
    setIsEditModalOpen(true);
  };

  const handleEditSuccess = (message: string, updatedHadith: Hadith) => {
    showNotification(message);
    setHadiths((prev) => prev.map((h) => (h.id === updatedHadith.id ? updatedHadith : h)));
    setPendingHadiths((prev) => prev.map((h) => (h.id === updatedHadith.id ? updatedHadith : h)));
  };

  const handleDeleteHadith = async (hadithId: string) => {
    if (!adminPasscode) return;
    try {
      const res = await fetch(`/api/hadiths/${hadithId}`, {
        method: "DELETE",
        headers: {
          "x-admin-passcode": adminPasscode,
        },
      });
      const data = await res.json();
      if (data.success) {
        showNotification(data.message);
        setHadiths((prev) => prev.filter((h) => h.id !== hadithId));
        setPendingHadiths((prev) => prev.filter((h) => h.id !== hadithId));
      } else {
        showNotification(data.error || "سڕینەوەی فەرموودە سەرکەوتوو نەبوو.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("تێکچوونی پەیوەندی سێرڤەر", "error");
    }
  };

  const handleApproveHadith = async (hadithId: string) => {
    if (!adminPasscode) return;
    try {
      const res = await fetch(`/api/hadiths/approve/${hadithId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ passcode: adminPasscode }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification(data.message);
        const approvedItem = pendingHadiths.find((h) => h.id === hadithId);
        if (approvedItem) {
          const updatedItem = { ...approvedItem, status: "approved" as const };
          setHadiths((prev) => [updatedItem, ...prev]);
        }
        setPendingHadiths((prev) => prev.filter((h) => h.id !== hadithId));
      } else {
        showNotification(data.error || "پەسەندکردنی فەرموودە سەرکەوتوو نەبوو.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("تێکچوونی پەیوەندی سێرڤەر", "error");
    }
  };

  const handleAiSearch = async (queryText: string) => {
    if (!queryText.trim()) return;
    setAiLoading(true);
    setAiError(null);
    setNoApiKey(false);
    setAiResults([]);
    
    try {
      const res = await fetch("/api/hadiths/search-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: queryText }),
      });
      const data = await res.json();
      if (data.success) {
        setAiResults(data.hadiths || []);
        showNotification("گەڕانی زیرەکی Gemini بە سەرکەوتوویی کۆتایی هات!");
      } else {
        if (data.isNoKey) {
          setNoApiKey(true);
          setAiError(data.error);
        } else {
          setAiError(data.error || "کێشەیەک لە گەڕانی زیرەکدا هەیە.");
        }
      }
    } catch (err: any) {
      console.error(err);
      setAiError("پەیوەندی سێرڤەر پەکیکەوت. تکایە دووبارە تاقیبکەرەوە.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmitAiResult = async (aiHadith: any) => {
    try {
      const res = await fetch("/api/hadiths", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...aiHadith,
          submittedBy: isAdmin ? "دەسەڵاتدار" : "پێشکەشکاری دەستکرد (Gemini)",
          adminPasscode: isAdmin ? adminPasscode : null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification(data.message);
        if (data.hadith.status === "approved") {
          setHadiths((prev) => [data.hadith, ...prev]);
        } else if (isAdmin) {
          setPendingHadiths((prev) => [data.hadith, ...prev]);
        }
        setAiResults((prev) => prev.filter((r) => r.textArabic !== aiHadith.textArabic));
      } else {
        showNotification(data.error || "تۆمارکردنەکە سەرکەوتوو نەبوو.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("سێرڤەر وەڵام ناداتەوە.", "error");
    }
  };

  const getBookCount = (bookId: string) => {
    return hadiths.filter((h) => h.bookId === bookId).length;
  };

  const currentDataset = viewTab === "approved" ? hadiths : pendingHadiths;

  // Filtered hadiths inside a selected book listing
  const filteredHadiths = currentDataset.filter((hadith) => {
    // Must match the selected book
    if (hadith.bookId !== activeBookId) return false;
    
    // Optional Search query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      return (
        hadith.textArabic.toLowerCase().includes(q) ||
        hadith.textKurdish.toLowerCase().includes(q) ||
        hadith.narrator.toLowerCase().includes(q) ||
        hadith.sourceDetails.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className={`min-h-screen transition-colors duration-300 flex flex-col ${
      darkMode ? "bg-slate-950 text-slate-100" : "bg-[#f8f7f4] text-slate-800"
    }`}>
      
      {/* Dynamic Sticky Top Navigation Bar matching the video layout */}
      <nav id="app-nav-bar" className={`sticky top-0 z-40 border-b transition-all px-4 py-3.5 flex items-center justify-between ${
        darkMode ? "bg-slate-900/95 border-slate-800" : "bg-white/95 border-slate-100"
      } backdrop-blur-md`}>
        
        {/* Left Side Controls (Home, Plus, Theme Toggle) */}
        <div className="flex items-center gap-3">
          {/* Theme Switcher Toggle (Moon/Sun) */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2.5 rounded-full transition-all cursor-pointer ${
              darkMode ? "bg-slate-800 text-yellow-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
            title={darkMode ? "گۆڕین بۆ ڕووناک" : "گۆڕین بۆ تاریک"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Plus Add Hadith Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className={`p-2.5 rounded-full transition-all cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white`}
            title="زیادکردنی فەرموودە"
          >
            <Plus className="w-4 h-4" />
          </button>

          {/* Home reset button */}
          {activeBookId !== "all" && (
            <button
              onClick={() => {
                setActiveBookId("all");
                setSearchQuery("");
              }}
              className={`p-2.5 rounded-full transition-all cursor-pointer ${
                darkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-705" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
              title="کتێبخانەی سەرەکی"
            >
              <Home className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Center Pill Display Name ("فەرموودەکانی پێغەمبەر ﷺ") */}
        <div className="flex items-center justify-center">
          <div className="px-5 py-2 rounded-full border border-emerald-100/30 bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-xs flex items-center gap-1.5 font-sans">
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping shrink-0" />
            <span>فەرموودەکانی پێغەمبەری خوا ﷺ</span>
          </div>
        </div>

        {/* Right Side Book icon */}
        <div className={`p-2 rounded-xl ${darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700"}`}>
          <BookMarked className="w-5 h-5" />
        </div>
      </nav>

      {/* Floating toast notification check */}
      {notification && (
        <div
          dir="rtl"
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-xl border flex items-center gap-3 max-w-sm transition-all duration-300 transform translate-y-0 ${
            notification.type === "success"
              ? "bg-slate-900 border-emerald-500/30 text-emerald-400"
              : "bg-rose-950 border-rose-500/30 text-rose-400"
          }`}
        >
          <div className="p-1 rounded-full bg-emerald-500/20">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xs font-bold leading-relaxed">{notification.text}</p>
        </div>
      )}

      {/* Primary body view content */}
      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-8 pb-20 flex-1 flex flex-col gap-8">
        
        {/* ==================== VIEW 1: CATALOGUE VIEW (Default screen) ==================== */}
        {activeBookId === "all" ? (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Elegant Calligraphic Title Block matching video */}
            <div className="text-center space-y-3 py-6">
              <h2 className={`font-serif text-3xl md:text-4xl font-bold tracking-wide ${
                darkMode ? "text-amber-100" : "text-slate-800"
              }`}>
                کتێبخانەی فەرموودە
              </h2>
              <p className={`text-xs md:text-sm font-medium ${darkMode ? "text-slate-400" : "text-slate-500"} flex items-center justify-center gap-1.5`}>
                <span>کۆکراوەی فەرموودەکانی پێغەمبەری خوا</span>
                <span className="text-emerald-600 select-none">ﷺ</span>
              </p>
            </div>

            {/* Smart Gemini Search Bar Banner (Exclusive Feature, Glossy card) */}
            <div className={`p-6 rounded-[24px] border ${
              darkMode 
                ? "bg-gradient-to-br from-slate-900 to-amber-950/20 border-amber-900/40 text-slate-200" 
                : "bg-gradient-to-b from-amber-50/60 to-white/95 border-amber-200/50 text-slate-800"
            } shadow-xs space-y-4`}>
              <div className="flex items-center gap-2 border-b pb-2 border-amber-200/20">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                <h3 className="font-bold text-xs sm:text-sm text-amber-800 dark:text-amber-400">
                  گەڕانی زیرەکی دەستکاریکراو بە Gemini AI
                </h3>
              </div>
              <p className="text-[11px] leading-relaxed opacity-90">
                هەر بابەت فەرزێک، ئامۆژگارییەک، یان حەدیسێک دەتەوێت لێرە بنووسە؛ زیرەکی دەستکرد بە عەرەبی دروست و کوردی ڕەوان دەیدۆزێتەوە!
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={aiSearchText}
                  onChange={(e) => setAiSearchText(e.target.value)}
                  placeholder="بۆ نموونە: گرنگی ڕەوشتی جوان، یان بەهەشت لەژێر پێی دایکانە..."
                  dir="rtl"
                  className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-right text-slate-800 dark:text-slate-100"
                />
                <button
                  onClick={() => handleAiSearch(aiSearchText)}
                  disabled={aiLoading || !aiSearchText.trim()}
                  className="px-5 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>لەکۆڵینەوەدایە...</span>
                    </>
                  ) : (
                    <>
                      <Sparkle className="w-3.5 h-3.5 text-amber-200" />
                      <span>گەڕانی زیرەک</span>
                    </>
                  )}
                </button>
              </div>

              {aiError && (
                <div className="text-[11px] text-rose-500 p-2.5 rounded-lg bg-rose-50/5 border border-rose-500/10 dark:bg-rose-950/20">
                  ⚠️ {aiError}
                </div>
              )}
            </div>

            {/* AI Results Block displayed cleanly under the premium banner */}
            {aiResults.length > 0 && (
              <div dir="rtl" className="bg-white dark:bg-slate-900 border border-amber-400/40 rounded-[24px] p-5 shadow-md space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-amber-100/20 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-1 px-2.5 rounded-lg bg-amber-600 text-amber-50 text-[10px] font-bold animate-pulse">
                      ئەنجامی Gemini
                    </span>
                    <h4 className="font-bold text-amber-900 dark:text-amber-100 text-xs sm:text-sm">
                      فەرموودە گونجاوەکان بۆ: " {aiSearchText} "
                    </h4>
                  </div>
                  <button
                    onClick={() => {
                      setAiResults([]);
                      setAiSearchText("");
                    }}
                    className="text-[10px] text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1.5 rounded-lg tracking-tight font-medium"
                  >
                    سڕینەوە
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {aiResults.map((resHadith, idx) => {
                    const book = BOOK_LIST.find((b) => b.id === resHadith.bookId);
                    const bookLabel = book ? book.nameKurdish : resHadith.bookId;
                    return (
                      <div
                        key={idx}
                        className="bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 p-4 rounded-xl space-y-3 relative overflow-hidden text-right"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-amber-800 bg-amber-50 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full">
                            📚 {bookLabel}
                          </span>
                          <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                            صحيح
                          </span>
                        </div>
                        <p className="font-serif text-slate-850 dark:text-slate-100 text-base leading-loose font-medium bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-100/50 dark:border-slate-800">
                          {resHadith.textArabic}
                        </p>
                        <p className="text-slate-700 dark:text-slate-350 text-xs font-medium leading-relaxed">
                          {resHadith.textKurdish}
                        </p>
                        <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-100/5 dark:border-slate-800/10 pt-2">
                          <span>ڕاوی: {resHadith.narrator}</span>
                          <button
                            onClick={() => handleSubmitAiResult(resHadith)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            تۆمارکردن لە سایت
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* List of 9 Books displayed as beautiful high-gloss colorful cards exactly matching video */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BOOK_LIST.map((oneBook) => {
                const design = BOOK_DESIGNS[oneBook.id] || BOOK_DESIGNS.bukhari;
                const totalInBook = getBookCount(oneBook.id);
                
                return (
                  <button
                    key={oneBook.id}
                    onClick={() => {
                      setActiveBookId(oneBook.id);
                      setSearchQuery("");
                    }}
                    className={`relative w-full overflow-hidden rounded-[24px] cursor-pointer text-right text-white p-7 shadow-xs hover:shadow-md transition-all duration-300 ease-out transform hover:-translate-y-1 hover:brightness-105 active:scale-98 flex flex-col justify-between min-h-[145px] ${design.bg}`}
                  >
                    {/* Decorative faded book outline graphic inside each card */}
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 opacity-15">
                      <BookOpen className="w-24 h-24 stroke-[1.25]" />
                    </div>

                    {/* Book Metadata details */}
                    <div className="space-y-1 z-10">
                      <h3 className="font-serif text-xl font-bold tracking-wide">
                        {oneBook.nameArabic}
                      </h3>
                      <p className="text-xs text-white/80 font-sans font-medium">
                        {oneBook.nameKurdish}
                      </p>
                    </div>

                    {/* Total Hadith Label count & chevron arrow */}
                    <div className="flex items-center justify-between z-10 mt-4 border-t border-white/10 pt-3">
                      <span className="text-xs text-white/90 font-medium bg-white/15 px-3 py-1 rounded-full">
                        {totalInBook} فەرموودە
                      </span>

                      {/* Small visual Chevron back icon matching video style */}
                      <div className="p-1 rounded-full bg-white/10 flex items-center justify-center">
                        <ChevronLeft className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Spacer */}
            <div className="my-2" />

            {/* Admin and review tabs directly at the bottom to maintain clean mobile catalog feel */}
            {isAdmin && pendingHadiths.length > 0 && (
              <div dir="rtl" className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-rose-500" />
                  <span className="text-xs font-bold text-rose-800 dark:text-rose-400">
                    ئێستا ({pendingHadiths.length}) فەرموودەی پێشکەشکراو هەیە چاوەڕێی چاودێرییە!
                  </span>
                </div>
                <button
                  onClick={() => {
                    setActiveBookId(pendingHadiths[0].bookId);
                    setViewTab("pending");
                  }}
                  className="px-3.5 py-1.5 bg-[#e05a3e] text-white font-bold rounded-lg text-xs"
                >
                  سەیرکردن
                </button>
              </div>
            )}

            {/* Admin Authentication Login Panel at bottom */}
            <AdminLogin
              isAdmin={isAdmin}
              onLoginSuccess={handleAdminLogin}
              onLogout={handleAdminLogout}
              savedPasscode={adminPasscode}
            />
          </div>
        ) : (
          
          // ==================== VIEW 2: BOOK DETAILS VIEW (Tapped on specific books) ====================
          <div className="flex flex-col gap-6 animate-fade-in" dir="rtl">
            
            {/* Headers back button structure exactly matching the videograph profile */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                {/* RTL Back arrow */}
                <button
                  onClick={() => {
                    setActiveBookId("all");
                    setSearchQuery("");
                    setViewTab("approved");
                  }}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    darkMode ? "bg-slate-900 hover:bg-slate-850 text-slate-300" : "bg-white hover:bg-slate-50 text-slate-700"
                  } border border-slate-100 dark:border-slate-800`}
                  title="گەڕانەوە بۆ کتێبخانە"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>

                {/* Display names of active book */}
                <div className="text-right">
                  <h2 className="font-serif text-lg md:text-xl font-bold">
                    {BOOK_LIST.find((b) => b.id === activeBookId)?.nameArabic}
                  </h2>
                  <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500 font-sans font-semibold">
                    {BOOK_LIST.find((b) => b.id === activeBookId)?.nameKurdish}
                  </p>
                </div>
              </div>

              {/* Counts inside book page */}
              <div className="text-xs font-bold text-slate-450 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/80 px-3.5 py-2 rounded-xl">
                {filteredHadiths.length} فەرموودە دۆزرایەوە
              </div>
            </div>

            {/* Admin view switcher toggled specifically for review tabs */}
            {isAdmin && pendingHadiths.length > 0 && (
              <div className="flex border-b border-slate-100 dark:border-slate-800/60 pb-1 gap-2">
                <button
                  onClick={() => setViewTab("approved")}
                  className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${
                    viewTab === "approved" 
                      ? "border-emerald-500 text-emerald-600" 
                      : "border-transparent text-slate-400"
                  }`}
                >
                  جێگیرکراوەکان ({hadiths.filter((h) => h.bookId === activeBookId).length})
                </button>
                <button
                  onClick={() => setViewTab("pending")}
                  className={`px-4 py-2 text-xs font-bold transition-all border-b-2 relative ${
                    viewTab === "pending" 
                      ? "border-[#e05a3e] text-[#e05a3e]" 
                      : "border-transparent text-slate-400"
                  }`}
                >
                  بۆ پێداچوونەوە ({pendingHadiths.filter((h) => h.bookId === activeBookId).length})
                  {pendingHadiths.filter((h) => h.bookId === activeBookId).length > 0 && (
                    <span className="absolute top-1 left-0 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                  )}
                </button>
              </div>
            )}

            {/* Search Input Box with round-2xl border matching video design */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="گەڕان لە فەرموودەکاندا..."
                className={`w-full border px-12 py-3.5 rounded-2xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all text-right ${
                  darkMode 
                    ? "bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-500" 
                    : "bg-white border-slate-100 text-slate-800 placeholder:text-slate-400"
                }`}
              />
              {/* Search Magnifier icon */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              {/* Clear search icon */}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md"
                >
                  سڕینەوە
                </button>
              )}
            </div>

            {/* Hadiths Listing block inside selected book details view */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-400 font-semibold">فەرموودەکان باردەکرێن...</p>
              </div>
            ) : filteredHadiths.length === 0 ? (
              
              /* No Hadith matching outcomes empty slate helper */
              <div className={`border p-12 text-center rounded-[24px] flex flex-col items-center justify-center space-y-4 ${
                darkMode ? "bg-slate-900/50 border-slate-850" : "bg-white border-slate-100"
              }`}>
                <div className="p-3 bg-amber-500/10 text-amber-500 rounded-full">
                  <RotateCcw className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-sm">هیچ فەرموودەیەک نەدۆزرایەوە!</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    تۆ کلیلە وشەی گەڕانەکەت بگۆڕە یان بەهۆی فلتەرەکەوەیە، ئەگەر دڵنیایت نییە دەتوانیت فەرموودەی نوێ بۆ ئەم جۆرە پێشکەش بکەیت.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <button
                    onClick={() => setSearchQuery("")}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200"
                  >
                    پاککردنەوەی گەڕان
                  </button>
                  <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                  >
                    پێشکەشکردنی فەرموودەکەت
                  </button>
                </div>
              </div>
            ) : (
              
              /* Render standard Hadith cards */
              <div className="grid grid-cols-1 gap-5">
                {filteredHadiths.map((hadith) => (
                  <HadithCard
                    key={hadith.id}
                    hadith={hadith}
                    isAdmin={isAdmin}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteHadith}
                    onApprove={handleApproveHadith}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Elegant, clean decorative footer */}
      <footer className={`mt-auto border-t text-center py-10 px-4 text-xs ${
        darkMode ? "border-slate-850 bg-slate-900/40 text-slate-500" : "border-slate-100 bg-white/50 text-slate-400"
      }`}>
        <div className="max-w-md mx-auto space-y-2">
          <div className="flex items-center justify-center gap-1">
            <span>گەشەی پێدراوە بە خۆشەویستییەوە بۆ گەنجانی مسوڵمان</span>
          </div>
          <p className="leading-relaxed text-[10px] opacity-80">
            پلاتفۆرمەکە پڕ کراوەتەوە بە فەرموودە لە سەرچاوە ڕەسەنەکانی فەرموودە (الكتب التسعة) بە وەرگێڕانی دروست.
          </p>
        </div>
      </footer>

      {/* Add Hadith Modal Dialog overlay */}
      <AddHadithModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmitSuccess={handleAddSuccess}
        adminPasscode={isAdmin ? adminPasscode : null}
      />

      {/* Edit Hadith Modal Dialog overlay */}
      <EditHadithModal
        isOpen={isEditModalOpen}
        hadith={hadithToEdit}
        onClose={() => {
          setIsEditModalOpen(false);
          setHadithToEdit(null);
        }}
        onEditSuccess={handleEditSuccess}
        adminPasscode={adminPasscode || ""}
      />
    </div>
  );
}
