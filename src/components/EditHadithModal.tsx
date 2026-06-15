import React, { useState, useEffect } from "react";
import { BOOK_LIST, Hadith } from "../types";
import { X, Edit2, Save } from "lucide-react";

interface EditHadithModalProps {
  isOpen: boolean;
  hadith: Hadith | null;
  onClose: () => void;
  onEditSuccess: (message: string, updatedHadith: Hadith) => void;
  adminPasscode: string;
}

export const EditHadithModal: React.FC<EditHadithModalProps> = ({
  isOpen,
  hadith,
  onClose,
  onEditSuccess,
  adminPasscode,
}) => {
  const [bookId, setBookId] = useState("");
  const [textArabic, setTextArabic] = useState("");
  const [textKurdish, setTextKurdish] = useState("");
  const [narrator, setNarrator] = useState("");
  const [sourceDetails, setSourceDetails] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hadith) {
      setBookId(hadith.bookId);
      setTextArabic(hadith.textArabic);
      setTextKurdish(hadith.textKurdish);
      setNarrator(hadith.narrator || "");
      setSourceDetails(hadith.sourceDetails || "");
      setError("");
    }
  }, [hadith, isOpen]);

  if (!isOpen || !hadith) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!textArabic.trim() || !textKurdish.trim()) {
      setError("تکایە دەقی فرەموودە بە عەرەبی و کوردی وەک یەک بنووسە.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/hadiths/${hadith.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookId,
          textArabic: textArabic.trim(),
          textKurdish: textKurdish.trim(),
          narrator: narrator.trim(),
          sourceDetails: sourceDetails.trim(),
          passcode: adminPasscode,
        }),
      });

      const data = await response.json();
      if (data.success) {
        onEditSuccess(data.message, data.hadith);
        onClose();
      } else {
        setError(data.error || "هەڵەیەک ڕوویدا لە کاتی دەستکاریکردنی فەرموودە.");
      }
    } catch (err) {
      console.error(err);
      setError("پەیوەندی لەگەڵ سێرڤەر سەرکەوتوو نەبوو.");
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
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-amber-50">
          <div className="flex items-center gap-2 text-amber-900">
            <Edit2 className="w-5 h-5 text-amber-700" />
            <h3 className="font-bold text-lg">ڕاستکردنەوە و دەستکاری کردنی فەرموودە</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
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

          {/* Book Category Switcher */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <span>کتێبەکەی بگۆڕە:</span>
            </label>
            <select
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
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
              <span>دەقی فەرموودە بە عەرەبی (ڕاستکردنەوە):</span>
            </label>
            <textarea
              value={textArabic}
              onChange={(e) => setTextArabic(e.target.value)}
              rows={3}
              dir="rtl"
              className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-lg font-serif leading-relaxed text-right font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            />
          </div>

          {/* Kurdish Translation */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>واتای کوردی کورت و تەمیسکراو:</span>
            </label>
            <textarea
              value={textKurdish}
              onChange={(e) => setTextKurdish(e.target.value)}
              rows={3}
              dir="rtl"
              className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            />
          </div>

          {/* Narrator and Source Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Narrator */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                <span>هاوەڵی گێڕەرەوە یان ڕاوی:</span>
              </label>
              <input
                type="text"
                value={narrator}
                onChange={(e) => setNarrator(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
              />
            </div>

            {/* Source Details */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                <span>سەرچاوەی فەرموودە:</span>
              </label>
              <input
                type="text"
                value={sourceDetails}
                onChange={(e) => setSourceDetails(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
              />
            </div>
          </div>
        </form>

        {/* Footer actions */}
        <div className="border-t border-slate-100 px-6 py-4 flex justify-end gap-2 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors cursor-pointer"
          >
            لابردن
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {loading ? (
              <span>خەریکە ڕاستدەکرێتەوە...</span>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>پاشەکەوتکردن گۆڕانکارییەکان</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
