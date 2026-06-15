import React, { useState } from "react";
import { ShieldAlert, Key, Unlock, LogOut } from "lucide-react";

interface AdminLoginProps {
  isAdmin: boolean;
  onLoginSuccess: (passcode: string) => void;
  onLogout: () => void;
  savedPasscode?: string | null;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  isAdmin,
  onLoginSuccess,
  onLogout,
  savedPasscode,
}) => {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showHelper, setShowHelper] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!passcode.trim()) {
      setError("تکایە تێپەڕەوشە داخڵ بکە");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/hadiths/verify-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });

      const data = await response.json();
      if (data.success) {
        onLoginSuccess(passcode.trim());
        setPasscode("");
      } else {
        setError(data.error || "کۆدەکەت نادروستە!");
      }
    } catch (err) {
      console.error(err);
      setError("کێشەیەک لە پەیوەندی سێرڤەر ڕوویدا.");
    } finally {
      setLoading(false);
    }
  };

  if (isAdmin) {
    return (
      <div dir="rtl" className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 text-amber-900 rounded-xl">
            <Unlock className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-sm">تۆ گۆڕدراویت بۆ دۆخی سەرپەرشتیار (دەسەڵاتدار)</h4>
            <p className="text-xs text-slate-500">ئێستا دەتوانیت فەرموودەکان چاک بکەیت، تەمیس بکەیت یان فەرموودە پێشکەشکراوەکان پەسەند بکەیت.</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full sm:w-auto px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>دەرچوون لە دۆخی سەرپەرشتیار</span>
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-start gap-3">
        <div className="p-2.5 bg-slate-50 text-slate-700 rounded-xl mt-0.5">
          <Key className="w-5 h-5 text-amber-700" />
        </div>
        <div>
          <h4 className="font-bold text-slate-800 text-sm">چوونەژوورەوەی سەرپەرشتیار (دەسەڵاتدار)</h4>
          <p className="text-xs text-slate-500 leading-relaxed">کۆدی تایبەتی خۆت داخڵ بکە بۆ گۆڕینی سایتەکە بۆ دۆخی دەستکاری و پێداچوونەوە و ڕاستکردنەوەی هەڵەکان.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="تێپەڕەوشەی تایبەت بنووسە..."
            className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-slate-300"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          {loading ? "خەریکە سەرپەرشتیار دەپشکنێت..." : "گۆڕین بۆ سەرپەرشتیار"}
        </button>
      </form>

      {error && (
        <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
          ⚠️ {error}
        </p>
      )}

      {showHelper && (
        <div className="relative p-3 bg-amber-50/50 border border-amber-100/50 rounded-xl text-xs text-amber-900/90 leading-relaxed">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold flex items-center gap-1.5 text-amber-800">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>کۆدی بنەڕەتی تاقیکردنەوە</span>
            </span>
            <button
              onClick={() => setShowHelper(false)}
              className="text-amber-700 hover:text-amber-900 font-extrabold cursor-pointer"
              title="سڕینەوەی تێبینی"
            >
              ×
            </button>
          </div>
          <span>بۆ تاقیکردنەوەی دۆخی بەڕێوەبەر، تکایە تێپەڕەوشەی بنەڕەتی پەسەندکراو بەکاربهێنە کە بریتییە لە: <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold select-all">hadith123</code></span>
        </div>
      )}
    </div>
  );
};
