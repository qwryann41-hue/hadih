import React, { useState } from "react";
import { BOOK_LIST, Hadith } from "../types";
import { X, Book, MessageSquare, User, HelpCircle, Save, CheckCircle } from "lucide-react";

interface AddHadithModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess: (message: string, hadith: Hadith) => void;
  adminPasscode?: string | null;
}

export const AddHadithModal: React.FC<AddHadithModalProps> = ({
  isOpen,
  onClose,
  onSubmitSuccess,
  adminPasscode,
}) => {
  const [bookId, setBookId] = useState("bukhari");
  const [textArabic, setTextArabic] = useState("");
  const [textKurdish, setTextKurdish] = useState("");
  const [narrator, setNarrator] = useState("");
  const [sourceDetails, setSourceDetails] = useState("");
  const [submittedBy, setSubmittedBy] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!textArabic.trim() || !textKurdish.trim()) {
      setError("تکایە دەقی عەرەبی فەرموودە و واتای کوردیەکەی بە ناچاری بنووسە.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/hadiths", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookId,
          textArabic: textArabic.trim(),
          textKurdish: textKurdish.trim(),
          narrator: narrator.trim() || undefined,
          sourceDetails: sourceDetails.trim() || undefined,
          submittedBy: submittedBy.trim() || undefined,
          adminPasscode: adminPasscode || undefined,
        }),
      });

      const data = await response.json();
      if (data.success) {
        onSubmitSuccess(data.message, data.hadith);
        // Reset form
        setTextArabic("");
        setTextKurdish("");
        setNarrator("");
        setSourceDetails("");
        setSubmittedBy("");
        onClose();
      } else {
        setError(data.error || "هەڵەیەک ڕوویدا لە کاتی زیادکردنی فەرموودە.");
      }
    } catch (err) {
      console.error(err);
      setError("پەیوەندی لەگەڵ سێرڤەر سەرکەوتوو نەبوو. تکایە دووبارە تاقیبکەرەوە.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div
        dir="rtl"
        className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-amber-50/50">
          <div className="flex items-center gap-2 text-amber-900">
            <Book className="w-5 h-5 text-amber-700" />
            <h3 className="font-bold text-lg">
              {adminPasscode ? "زیادکردنی ڕاستەوخۆی فەرموودە (دەسەڵاتدار)" : "پێشکەشکردنی فەرموودەی نوێ بۆ پێداچوونەوە"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl font-medium">
              ⚠️ {error}
            </div>
          )}

          {!adminPasscode && (
            <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-100/40 text-xs text-amber-800 leading-relaxed">
              💡 <strong>تێبینی:</strong> فەرموودەکەت سەرەتا دەچێتە بەشی "پێداچوونەوە" و پێویستە دەسەڵاتدار یەکەمجار سەیری بکات و پەسەندی بکات پێش ئەوەی لە پەڕەی گشتی بڵاوببێتەوە.
            </div>
          )}

          {/* Book Category Switcher */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <span>کتێبی سەرەکی فەرموودە:</span>
              <span className="text-red-500">*</span>
            </label>
            <select
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full bg-slate-50 hover:bg-slate-100/50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            >
              {BOOK_LIST.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.nameKurdish} ({book.nameArabic})
                </option>
              ))}
            </select>
          </div>

          {/* Arabic Text */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>دەقی فەرموودە بە عەرەبی:</span>
                <span className="text-red-500">*</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">بە عەرەبی بێ هەڵە بنووسرێت</span>
            </label>
            <textarea
              value={textArabic}
              onChange={(e) => setTextArabic(e.target.value)}
              rows={3}
              placeholder="مثال: إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ..."
              dir="rtl"
              className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-lg font-serif leading-relaxed text-right font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-slate-300"
            />
          </div>

          {/* Kurdish Translation */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>واتای کوردی (تەرجەمە):</span>
                <span className="text-red-500">*</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">ڕوونکردنەوە و وەرگێڕانی فەرموونەکە</span>
            </label>
            <textarea
              value={textKurdish}
              onChange={(e) => setTextKurdish(e.target.value)}
              rows={3}
              placeholder="بۆ نموونە: کردەوەکان بە پێی نیەتەکان بەر بڕیار دەدرێن..."
              dir="rtl"
              className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-slate-300"
            />
          </div>

          {/* Submitter & Metadata Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Narrator */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>هاوەڵی گێڕەرەوە یان ڕاوی:</span>
              </label>
              <input
                type="text"
                value={narrator}
                onChange={(e) => setNarrator(e.target.value)}
                placeholder="بۆ نموونە: عومەری کوڕی خەتاب (ڕەزای خوای لێبێت)"
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-slate-300"
              />
            </div>

            {/* Source Details */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>سەرچاوە و سەرپەڕی فەرموودە:</span>
              </label>
              <input
                type="text"
                value={sourceDetails}
                onChange={(e) => setSourceDetails(e.target.value)}
                placeholder="بۆ نموونە: کتێبی باوەڕ، ژمارە یا لاپەڕە"
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-slate-300"
              />
            </div>
          </div>

          {/* Submitter Name (if public) or "Admin" indicator */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>ناوی پێشکەشکار / تۆمارکەر:</span>
            </label>
            <input
              type="text"
              value={submittedBy}
              disabled={!!adminPasscode}
              onChange={(e) => setSubmittedBy(e.target.value)}
              placeholder={adminPasscode ? "دەسەڵاتدار (بۆخۆت)" : "بۆ نموونە: کاروان عەلی"}
              className="w-full bg-slate-50 disabled:bg-indigo-50/10 disabled:text-amber-800 disabled:font-semibold disabled:border-amber-200 border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-slate-300"
            />
          </div>
        </form>

        {/* Footer actions */}
        <div className="border-t border-slate-100 px-6 py-4 flex justify-end gap-2 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors cursor-pointer"
          >
            پەشیمانبوونەوە
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {loading ? (
              <span>خەریکە جێبەجێ دەبێت...</span>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>تۆمارکردن فەرموودە</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
