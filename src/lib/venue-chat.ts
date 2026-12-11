import { VENUE_CONFIG } from "@/config/venue";

export type ChatLanguage = "en" | "tl" | "taglish";
export type ChatLink = "booking" | "rates" | "lookup" | "visit";

export interface ChatReply {
  text: string;
  link?: ChatLink;
}

export const CHAT_LIMIT = 400;

const hours = VENUE_CONFIG.operatingHours;

export const CHAT_COPY = {
  en: {
    greeting: "Hi! I can help with rates, schedules, and booking. What would you like to know?",
    prompts: ["What are your opening hours?", "How much is a court?", "Can I get a refund?"],
    hours: `MARTA and NILA are open ${hours}. Each slot runs for two hours.`,
    rates: "Rates are being finalized. Check Courts & Rates for the latest details.",
    booking: "Pick a court and time in the Booking Hub. Guest booking is available without an account.",
    lookup: "Open Find my booking to check your reservation. Enter your details there.",
    visit: "The covered courts are at Margal Sports Center.",
    unknown: "I don’t have that information yet.",
    private: "Keep phone numbers, booking references, and payment details out of chat. Use the Booking Hub for your reservation.",
    pending: "Replying…",
    placeholder: "Ask about the courts…",
  },
  tl: {
    greeting: "Hello po! Pwede ko pong tulungan kayo sa rates, schedule, at booking. Ano po ang maitutulong ko?",
    prompts: ["Ano po ang oras ng bukas?", "Magkano po ang court?", "Pwede po bang magpa-refund?"],
    hours: `Bukas po ang MARTA at NILA araw-araw mula 8:00 AM hanggang 12:00 AM. Dalawang oras po ang bawat slot.`,
    rates: "Inaayos pa po ang presyo. Tingnan po ang Courts & Rates para sa mga update.",
    booking: "Pumili po ng court at oras sa Booking Hub. Pwede po kayong mag-book kahit walang account.",
    lookup: "Sa Find my booking po ninyo maaaring tingnan ang reservation at ilagay ang mga detalye.",
    visit: "Nasa Margal Sports Center po ang mga covered court.",
    unknown: "Wala pa po akong impormasyon tungkol diyan.",
    private: "Sa Booking Hub na lang po ilagay ang inyong numero, booking reference, at detalye ng bayad.",
    pending: "Sumasagot po…",
    placeholder: "Magtanong po tungkol sa courts…",
  },
  taglish: {
    greeting: "Hi po! Pwede kitang tulungan sa rates, schedule, at booking. Ano'ng gusto mong malaman?",
    prompts: ["Anong oras po kayo open?", "Magkano po ang rate?", "Pwede po bang magpa-refund?"],
    hours: `Open po ang MARTA at NILA ${hours}. Two hours po ang bawat slot.`,
    rates: "Fina-finalize pa po ang rates. Check po ang Courts & Rates para sa updates.",
    booking: "Pili po kayo ng court at time sa Booking Hub. Pwede po ang guest booking kahit walang account.",
    lookup: "Punta po sa Find my booking. Doon po ilagay ang details para ma-check ang reservation.",
    visit: "Nasa Margal Sports Center po ang covered courts.",
    unknown: "Wala pa po akong info tungkol diyan.",
    private: "Sa Booking Hub na lang po ilagay ang phone number, booking reference, at payment details.",
    pending: "Sumasagot po…",
    placeholder: "Ask po about the courts…",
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
  if (/refund|non-refundable|cancel/.test(question)) {
    return {
      text: language === "en"
        ? VENUE_CONFIG.policyStatement
        : "Non-refundable po ang downpayment. Pakisuri po ang petsa, oras, at court bago magbayad.",
    };
  }
  if (/\b(?:find|check|lookup|reference)\b.*\bbooking\b|\bbooking reference\b/.test(question)) {
    return { text: copy.lookup, link: "lookup" };
  }
  if (/\b(?:rates?|prices?|cost|magkano|presyo|bayad)\b|how much/.test(question)) {
    return { text: copy.rates, link: "rates" };
  }
  if (/opening hours?|\bhours\b|\bwhat time.*open|\banong oras|\boras ng bukas|\bclosing time/.test(question)) {
    return { text: copy.hours, link: "booking" };
  }
  if (/\b(?:book(?:ing)?|reserve|reservation|slots?|availability|available|schedule)\b|may bakante/.test(question)) {
    return { text: copy.booking, link: "booking" };
  }
  if (/\b(?:location|address|directions|where|saan)\b/.test(question)) {
    return { text: copy.visit, link: "visit" };
  }
}
