/**
 * Types representing a Hadith and Book categories
 */

export interface Hadith {
  id: string;
  bookId: string; // id representing one of the 9 requested books
  textArabic: string;
  textKurdish: string;
  narrator: string; // Sahabi or narrator
  sourceDetails: string; // e.g. Hadith number, chapter, page
  status: "approved" | "pending";
  submittedBy: string; // Name of person who added or "Admin"
  submittedAt: string; // ISO string
}

export interface Book {
  id: string;
  nameArabic: string;
  nameKurdish: string;
  totalHadiths?: number;
  description: string;
}

export const BOOK_LIST: Book[] = [
  {
    id: "bukhari",
    nameArabic: "صحيح البخاري",
    nameKurdish: "صەحیحی بوخاری",
    description: "کۆکراوەی فەرموودە هەموار و ڕاستەکانی ئیمامی بوخاری، کە بە ڕاستترین پەڕتووکی فەرموودە دادەنرێت لە مێژوودا."
  },
  {
    id: "muslim",
    nameArabic: "صحيح مسلم",
    nameKurdish: "صەحیحی موسلم",
    description: "یەکێکە لە دوو پەڕتووکە هەرە ڕاستەکەی فەرموودە (صحيحين) کە لەلایەن ئیمامی موسلم کۆکراوەتەوە."
  },
  {
    id: "abudawud",
    nameArabic: "سنن أبي داود",
    nameKurdish: "سونەنی ئەبوو داود",
    description: "پەڕتووکێکی فەرموودەی ناودارە کە جەخت لەسەر فەرموودەکانی پەیوەندیدار بە حوکمە شەرعییەکان (احکام) دەکاتەوە."
  },
  {
    id: "nasai",
    nameArabic: "سنن النسائي",
    nameKurdish: "سونەنی نەسائی",
    description: "یەکێکە لە شەش پەڕتووکە سەرەکییەکەی (الكتب الستة) فەرموودە کە بە کۆکردنەوە و لێکۆڵینەوەی جوان دەناسرێتەوە."
  },
  {
    id: "tirmidhi",
    nameArabic: "سنن الترمذي",
    nameKurdish: "سونەنی ترمزی",
    description: "بە تایبەتمەندی پلەبەندکردنی فەرموودەکان (صحيح، حسن، ضعيف) و باسکردنی بۆچوونی فەقیهەکان دەناسرێتەوە."
  },
  {
    id: "ibnmajah",
    nameArabic: "سنن ابن ماجه",
    nameKurdish: "سونەنی ئیبن ماجە",
    description: "یەکێکە لە گەورەترین پێنجینە یان شەشینەکانی پەڕتووکی فەرموودەی سوننە."
  },
  {
    id: "ahmad",
    nameArabic: "مسند أحمد",
    nameKurdish: "موسنەدی ئەحمەد",
    description: "پەڕتووکێکی گەورە و گشتگیرە کە لەلایەن ئیمامی ئەحمەدی کوڕی حەنبەل کۆکراوەتەوە کە فەرموودەکان بەپێی ناوی هاوەڵان ڕیزکراون."
  },
  {
    id: "darimi",
    nameArabic: "مسند الدارمي",
    nameKurdish: "موسنەدی دارمی",
    description: "موسنەدی ئیمامی دارمی کە کۆکراوەیەکی بەنرخی فەرموودەیە لەسەر بابەتە سەرەکییەکانی ژیان و شەرع."
  },
  {
    id: "jami_saghir",
    nameArabic: "صحيح جامع الصغير",
    nameKurdish: "صەحیحی جامیعی سەغیر",
    description: "کۆکراوەی فەرموودە کورت و بەپێزەکانی پێغەمبەر (ﷺ) کە لە لایەن ئیمامی جەلالەدینی سیوتی نووسراوە و شێخ ئەلبانی پاکنووسی کردووە."
  }
];
