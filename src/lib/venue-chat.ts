import { VENUE_CONFIG } from "@/config/venue";

export type ChatLanguage = "en" | "tl" | "taglish";
export type ChatLink = "booking" | "rates" | "lookup" | "visit";

export interface ChatReply {
  text: string;
  link?: ChatLink;
}

export const CHAT_LIMIT = 400;

const filipinoWords = new Set("po opo ba bang ako kami kayo namin natin ninyo iyon yung ang ng mga sa ano anong saan nasaan paano pwede puwede maaari bukas sarado oras araw hanggang bakante magkano presyo bayad salamat kailan kumusta kamusta umaga hapon gabi petsa linggo sige iskedyul".split(" "));
const englishWords = new Set("hi hello how what when where which is are can could would do does you your court courts rate rates price prices cost hours open opening close closing book booking reserve reservation schedule available availability slot slots today tomorrow daily every refund cancel payment located check find".split(" "));
const acknowledgments = new Set("yes no ok okay sige salamat thanks thank you po opo maraming".split(" "));

export function resolveChatLanguage(input: string, previous?: ChatLanguage): ChatLanguage {
  const words = input.toLowerCase().match(/[a-z]+/g) ?? [];
  if (previous && words.every((word) => acknowledgments.has(word))) return previous;

  const hasFilipino = words.some((word) => filipinoWords.has(word) || /^(?:paki|magpa|kansela|reserba)/.test(word));
  const hasEnglish = words.some((word) => englishWords.has(word));
  if (hasFilipino && hasEnglish) return "taglish";
  if (hasFilipino) return "tl";

  // A single topic word can continue a conversation without changing its language.
  return hasEnglish && words.length > 1 ? "en" : previous ?? "en";
}

const hours = VENUE_CONFIG.operatingHours;

export const CHAT_COPY = {
  en: {
    greeting: "Hi! I can help with rates, schedules, and booking. What would you like to know?",
    prompts: ["What are your opening hours?", "How much is a court?", "Can I get a refund?"],
    thanks: "YouÃ¢â‚¬â„¢re welcome!",
    hours: `MARTA and NILA are open ${hours}. Each slot runs for one hour.`,
    rates: "Court rental is PHP 250 per hour before 2 PM and PHP 350 per hour from 2 PM. Book in one-hour blocks.",
    booking: "Pick a court and time in the Booking Hub. Guest booking is available without an account.",
    lookup: "Open Find my booking to check your reservation. Enter your details there.",
    visit: "The covered courts are at Margal Sports Center.",
    unknown: "I donÃ¢â‚¬â„¢t have that information yet.",
    private: "Keep phone numbers, booking references, and payment details out of chat. Use the Booking Hub for your reservation.",
    pending: "ReplyingÃ¢â‚¬Â¦",
    placeholder: "Ask about the courtsÃ¢â‚¬Â¦",
  },
  tl: {
    greeting: "Kumusta po! Maaari ko kayong tulungan sa presyo, iskedyul, at pagpapareserba.",
    thanks: "Walang anuman po!",
    hours: `Bukas po ang MARTA at NILA araw-araw mula 8:00 AM hanggang 12:00 AM. Isang oras po ang bawat sesyon.`,
    rates: "PHP 250 kada oras bago mag-2 PM at PHP 350 kada oras mula 2 PM. Isang oras bawat booking.",
    booking: "Pumili po ng court at oras sa Booking Hub. Pwede po kayong mag-book kahit walang account.",
    lookup: "Sa Find my booking po ninyo maaaring tingnan ang reservation at ilagay ang mga detalye.",
    visit: "Nasa Margal Sports Center po ang mga covered court.",
    unknown: "Wala pa po akong impormasyon tungkol diyan.",
    private: "Sa Booking Hub na lang po ilagay ang inyong numero, booking reference, at detalye ng bayad.",
    pending: "Sumasagot poÃ¢â‚¬Â¦",
    placeholder: "Magtanong po tungkol sa courtsÃ¢â‚¬Â¦",
  },
  taglish: {
    greeting: "Hi po! Pwede kitang tulungan sa rates, schedule, at booking. Ano'ng gusto mong malaman?",
    thanks: "YouÃ¢â‚¬â„¢re welcome po!",
    hours: `Open po ang MARTA at NILA ${hours}. One hour po ang bawat slot.`,
    rates: "PHP 250/hour before 2 PM at PHP 350/hour from 2 PM. One hour po bawat booking.",
    booking: "Pili po kayo ng court at time sa Booking Hub. Pwede po ang guest booking kahit walang account.",
    lookup: "Punta po sa Find my booking. Doon po ilagay ang details para ma-check ang reservation.",
    visit: "Nasa Margal Sports Center po ang covered courts.",
    unknown: "Wala pa po akong info tungkol diyan.",
    private: "Sa Booking Hub na lang po ilagay ang phone number, booking reference, at payment details.",
    pending: "Sumasagot poÃ¢â‚¬Â¦",
    placeholder: "Ask po about the courtsÃ¢â‚¬Â¦",
  },
} satisfies Record<ChatLanguage, Record<string, string | string[]>>;

export const CHAT_LINKS: Record<ChatLink, { href: string; label: string }> = {
  booking: { href: "/hub", label: "Book a court" },
  rates: { href: "/hub?view=rates", label: "Courts & rates" },
  lookup: { href: "/hub?view=lookup", label: "Find my booking" },
  visit: { href: "/#visit", label: "Plan your visit" },
};

export function hasPrivateChatDetails(text: string) {
  return /[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:MRT|WLK)-\d{4}-[\w-]+\b|(?:\d[\s().+-]*){10,}/i.test(text);
}

export function getVenueReply(input: string, language: ChatLanguage): ChatReply | undefined {
  const copy = CHAT_COPY[language];
  const question = input.toLowerCase();

  if (hasPrivateChatDetails(input)) return { text: copy.private, link: "lookup" };
  if (/^(?:hi|hey|hello|kumusta|kamusta)(?: po)?[!.? ]*$/.test(question)) return { text: copy.greeting };
  if (/^(?:thanks|thank you|salamat|maraming salamat)(?: po)?[!.? ]*$/.test(question)) return { text: copy.thanks };
  if (/refund|non-refundable|cancel|kansela|ibalik.*bayad/.test(question)) {
    return {
      text: language === "en"
        ? VENUE_CONFIG.policyStatement
        : "Walang downpayment. I-message po ang staff para mag-confirm o magkansela.",
    };
  }
  if (/\b(?:find|check|lookup|reference)\b.*\bbooking\b|\bbooking reference\b/.test(question)) {
    return { text: copy.lookup, link: "lookup" };
  }
  if (/\b(?:rates?|prices?|cost|magkano|presyo|bayad)\b|how much/.test(question)) {
    return { text: copy.rates, link: "rates" };
  }
  if (/opening hours?|\bhours\b|\bwhat time.*open|\banong oras|\boras ng bukas|\b(?:ilang oras|kailan.*bukas|bukas po ba)|\bclosing time/.test(question)) {
    return { text: copy.hours, link: "booking" };
  }
  if (/\b(?:book(?:ing)?|reserve|reservation|slots?|availability|available|schedule)\b|\b(?:bakante|iskedyul|reserba\w*|magpa-?reserba|mag-?book|mag-?pareserba)\b/.test(question)) {
    return { text: copy.booking, link: "booking" };
  }
  if (/\b(?:location|address|directions|where|saan|nasaan|matatagpuan)\b/.test(question)) {
    return { text: copy.visit, link: "visit" };
  }
}
