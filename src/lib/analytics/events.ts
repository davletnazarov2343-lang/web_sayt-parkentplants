/**
 * Marketing event tracking — Meta Pixel + GA4 + Yandex.Metrika.
 *
 * Foydalanish:
 *   import { trackEvent } from "@/lib/analytics/events";
 *   trackEvent("lead", { source: "hero_form" });
 *
 * Eslatma: `source` (va medium/campaign/...) parametrlari GA4'ga `placement`
 * (placement_medium, placement_campaign...) nomi bilan ketadi — GA4'da bu nomlar
 * trafik-manba uchun band va sessiya atributsiyasini buzadi ("fab / (not set)").
 * Chaqiruvchilar baribir `source` deb yozaveradi; almashtirish shu yerda.
 *
 * Server-side render'da skip qiladi (window yo'q).
 */

type FbqStandardEvent =
  | "Lead"
  | "Contact"
  | "ViewContent"
  | "InitiateCheckout"
  | "CompleteRegistration"
  | "Subscribe"
  | "Search";

type GaEventName =
  | "generate_lead"
  | "contact"
  | "view_item"
  | "begin_checkout"
  | "sign_up";

type YmEventName = string;

// O'yin ichidagi event nomidan har bir tracker'ga mapping
const EVENT_MAP: Record<
  string,
  { fbq?: FbqStandardEvent; ga?: GaEventName; ym?: YmEventName }
> = {
  // Eng muhim — lead yaratildi
  lead: { fbq: "Lead", ga: "generate_lead", ym: "lead_submit" },
  // Kontakt (WhatsApp/Telegram/phone/email klik)
  contact_whatsapp: { fbq: "Contact", ga: "contact", ym: "contact_whatsapp" },
  contact_telegram: { fbq: "Contact", ga: "contact", ym: "contact_telegram" },
  contact_phone: { fbq: "Contact", ga: "contact", ym: "contact_phone" },
  contact_email: { fbq: "Contact", ga: "contact", ym: "contact_email" },
  // Form boshlash
  lead_form_start: {
    fbq: "InitiateCheckout",
    ga: "begin_checkout",
    ym: "form_start",
  },
  // Sahifa kontentini ko'rish (CTA, scroll-based)
  view_nurseries: { fbq: "ViewContent", ga: "view_item", ym: "view_nurseries" },
  view_b2b_process: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_b2b_process",
  },
  view_about: { fbq: "ViewContent", ga: "view_item", ym: "view_about" },
  view_granny_smith: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_granny_smith",
  },
  view_devil_gala: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_devil_gala",
  },
  view_black_splendor: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_black_splendor",
  },
  view_pink_lady: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_pink_lady",
  },
  view_golden_delicious: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_golden_delicious",
  },
  view_sweet_aryana: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_sweet_aryana",
  },
  view_crimson_seedless: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_crimson_seedless",
  },
  view_red_globe: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_red_globe",
  },
  view_autumn_royal: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_autumn_royal",
  },
  view_princess: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_princess",
  },
  view_avatar: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "view_avatar",
  },
  // Maqola ochildi (params: { slug }) — ViewTracker orqali
  view_article: { fbq: "ViewContent", ga: "view_item", ym: "view_article" },
  // Video player — Shuhrat aka videosi ko'rildi
  video_play: { fbq: "ViewContent", ga: "view_item", ym: "video_play" },
  // Hero CTA bosish
  hero_cta_nurseries: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "hero_cta_nurseries",
  },
  hero_cta_consultation: {
    fbq: "ViewContent",
    ga: "view_item",
    ym: "hero_cta_consultation",
  },
};

// GA4'da band (reserved) trafik-manba parametrlari → xavfsiz nomlar.
// Faqat GA payload'iga qo'llanadi; Meta va Yandex params o'zgarishsiz ketadi.
const GA_RESERVED_PARAM_RENAMES: Record<string, string> = {
  source: "placement",
  medium: "placement_medium",
  campaign: "placement_campaign",
  campaign_id: "placement_campaign_id",
  term: "placement_term",
  content: "placement_content",
};

// contact_* event kalitidan GA4 `method` qiymati (GA'da hammasi bitta `contact` event)
const GA_CONTACT_METHODS: Record<string, string> = {
  contact_phone: "phone",
  contact_telegram: "telegram",
  contact_whatsapp: "whatsapp",
  contact_email: "email",
};

function buildGaParams(
  eventKey: string,
  params?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  const method = GA_CONTACT_METHODS[eventKey];
  if (!params && !method) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    out[GA_RESERVED_PARAM_RENAMES[key] ?? key] = value;
  }
  if (method) out.method = method;
  return out;
}

type FbqWindow = Window & {
  fbq?: (action: "track" | "trackCustom", event: string, params?: Record<string, unknown>) => void;
  gtag?: (action: "event", event: string, params?: Record<string, unknown>) => void;
  ym?: (counterId: number, action: string, target: string, params?: Record<string, unknown>) => void;
};

export function trackEvent(
  eventKey: keyof typeof EVENT_MAP,
  params?: Record<string, unknown>,
): void {
  if (typeof window === "undefined") return;
  const win = window as FbqWindow;
  const mapping = EVENT_MAP[eventKey];
  if (!mapping) return;

  try {
    // 1. Meta Pixel
    if (win.fbq && mapping.fbq) {
      win.fbq("track", mapping.fbq, params);
    }
    // 2. Google Analytics 4
    if (win.gtag && mapping.ga) {
      win.gtag("event", mapping.ga, buildGaParams(eventKey, params));
    }
    // 3. Yandex.Metrika
    const ymId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;
    if (win.ym && ymId && mapping.ym) {
      win.ym(Number(ymId), "reachGoal", mapping.ym, params);
    }
  } catch (err) {
    // Sukunatda yutib yuboramiz — tracker xatolari foydalanuvchini bo'lmasligi shart
    if (process.env.NODE_ENV !== "production") {
      console.warn("[analytics] trackEvent failed:", err);
    }
  }
}

export type TrackEventKey = keyof typeof EVENT_MAP;
