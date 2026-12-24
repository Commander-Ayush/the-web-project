/* ==========================================================================
   Bakery Demo — Per-Client Admin API Adapter (ThWebProject)
   Mirrors SecureVista's demo admin pattern: resolves client ID from
   /demo-cake-site/admin/{id}, talks to /api/demo-cake/{id}/admin, and
   opens directly into the interactive demo console without a password gate.
   ========================================================================== */

const API_MODE = "demo";

const DEMO_CLIENT_ID = (() => {
  const m = location.pathname.match(/\/demo-cake-site\/admin\/(\d+)/);
  if (m) return Number(m[1]);
  const q = Number(new URLSearchParams(location.search).get("clientId"));
  return Number.isFinite(q) && q >= 0 ? q : 0;
})();

const DEMO_STOREFRONT_URL = DEMO_CLIENT_ID > 0 ? `/demo-cake-site/${DEMO_CLIENT_ID}` : "/demo-cake-site";
const API_BASE = `/api/demo-cake/${DEMO_CLIENT_ID}`;

function getToken() {
  return "demo-bakery-session";
}
function setToken() {}
function clearToken() {}
function goToLogin() {
  location.href = DEMO_STOREFRONT_URL;
}

const STUDIO_IMAGES = [
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856919/fg8fwhxdm6iyiqyb9taw.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/zstxglih2wdxrg4qdbzz.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856921/imesy7vxphwq2j6zgrlh.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856922/roer7l6fbdl18df8uylo.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856916/ntyi9gr9tdrxcqtzgavc.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856929/wl9mbfenhxjqqcytgm9p.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856923/hviatsnwapxx2z8i8max.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856930/th8mcfs3qxs6iph4dtsf.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856924/pyeetptuw2mrj31ksrf3.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856927/gflufubofdwd62b6ppeo.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856925/jfzgatb9tu9wmgygf9ti.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856926/zy9pavgcvcslcwrx3ape.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856928/hvzdv5a5egxeryl5on20.jpg"
];

const DEFAULT_CATEGORIES = [
  { id: 1, slug: "slices", label: "Cake Slices & Petit Gâteaux", sortOrder: 1 },
  { id: 2, slug: "pastries", label: "Morning Pastries", sortOrder: 2 },
  { id: 3, slug: "cupcakes", label: "Cupcakes & Macarons", sortOrder: 3 },
  { id: 4, slug: "seasonal", label: "Winter & Holiday", sortOrder: 4 },
  { id: 5, slug: "drinks", label: "Coffee & Botanical Teas", sortOrder: 5 }
];

const DEFAULT_SETTINGS = {
  catering: {
    enabled: true,
    badge: "Office & B2B Partners",
    title: "Corporate Catering & Wholesale",
    desc: "Curated pastry platters for studio breakfasts, custom logo cupcakes for product launches, and daily morning wholesale deliveries for boutique cafés & hotels.",
    ctaLabel: "Inquire for Catering / Wholesale",
    tastingBoxEnabled: true,
    tastingBoxPrice: 42,
    highlights: [
      { title: "Office Breakfast Platters", detail: "Starting at 12 guests ($135+) with chilled setup" },
      { title: "Branded Corporate Gifting", detail: "Custom ribbon colors, edible logos & nationwide drops" },
      { title: "Café & Hotel Wholesale", detail: "Fresh daily viennoiserie & signature cake slices" }
    ],
    inquiryTypes: [
      "Office / Corporate Catering",
      "Café / Hotel Wholesale",
      "Branded Corporate Gifting",
      "Private Party / Shower"
    ]
  },
  customCake: {
    enabled: true,
    leadTimeDays: 3,
    allowInscription: true,
    palettes: [
      { shortLabel: "Blush", name: "Blush Rose", hex: "#f4d8dc", enabled: true },
      { shortLabel: "Sage", name: "Pistachio Sage", hex: "#dce7dc", enabled: true },
      { shortLabel: "Butter", name: "Lemon Butter", hex: "#fbf0cc", enabled: true },
      { shortLabel: "Lilac", name: "Lavender Mist", hex: "#e8e0f2", enabled: true },
      { shortLabel: "Ivory", name: "Ivory Pearl", hex: "#f7efe8", enabled: true }
    ],
    sizes: [
      { name: '6" Classic', serves: "8–10 guests", tiers: 1, price: 78, enabled: true },
      { name: '8" Gathering', serves: "16–20 guests", tiers: 2, price: 118, enabled: true },
      { name: "Two-Tier", serves: "35–45 guests", tiers: 3, price: 235, enabled: true }
    ],
    flavors: [
      { label: "Strawberry Rose Champagne", value: "Strawberry Rose Champagne · Vanilla Bean Buttercream", enabled: true },
      { label: "Sicilian Pistachio & Raspberry", value: "Sicilian Pistachio · Tart Raspberry Compote", enabled: true },
      { label: "Honey Lemon Elderflower", value: "Honey Lemon Curd · Elderflower Cream", enabled: true },
      { label: "Earl Grey & Lavender Berry", value: "Earl Grey Chiffon · Lavender Blackberry", enabled: true },
      { label: "White Chocolate Praline", value: "Toasted Hazelnut · Ivory White Chocolate", enabled: true }
    ]
  },
  faqs: [],
  socials: [
    { id: "instagram", name: "Instagram", handle: "", enabled: true, builtIn: true },
    { id: "facebook", name: "Facebook", handle: "", enabled: false, builtIn: true },
    { id: "tiktok", name: "TikTok", handle: "", enabled: false, builtIn: true },
    { id: "snapchat", name: "Snapchat", handle: "", enabled: false, builtIn: true },
    { id: "x", name: "X (Twitter)", handle: "", enabled: false, builtIn: true }
  ],
  cakeBox: {
    homeDeliveryEnabled: true,
    homeDeliveryMessage: "For chilled local home delivery, give our bakery a quick call so we can confirm your address & courier time!",
    complimentaryEnabled: false,
    complimentaryText: "Complimentary handwritten gift card & 2 tasting macarons",
    discountEnabled: false,
    discountType: "buy_x_get_percent",
    discountLabel: "Buy 2+ Get 20% Off",
    discountValue: 20,
    minItems: 2,
    taxPercent: 0,
    subtitle: "Takeaway pickup & chilled delivery"
  }
};

async function demoRequest(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    ...options,
    headers: { ...(options.headers || {}) }
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err && err.message) msg = err.message;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json().catch(() => null);
}

const demoGet = (path) => demoRequest(path, { method: "GET" });
const demoSend = (method, path, body) =>
  demoRequest(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

const AdminApi = {
  STUDIO_IMAGES,
  DEFAULT_SETTINGS,
  DEFAULT_CATEGORIES,
  DEMO_CLIENT_ID,
  DEMO_STOREFRONT_URL,

  getCategoryLabel(slug) {
    const found = DEFAULT_CATEGORIES.find((c) => c.slug === slug);
    return found ? found.label : slug || "Menu Item";
  },

  async login() {
    return { token: "demo-bakery-session" };
  },

  logout() {},

  getDashboardSummary() {
    return demoGet("/admin/dashboard");
  },

  getOrders() {
    return demoGet("/admin/orders");
  },

  updateOrderStatus(id, status) {
    return demoSend("PATCH", `/admin/orders/${encodeURIComponent(id)}/status`, { status });
  },

  deleteOrder(id) {
    return demoSend("DELETE", `/admin/orders/${encodeURIComponent(id)}`);
  },

  getMenuCatalog() {
    return demoGet("/admin/menu");
  },

  saveMenuItem(item) {
    if (item.id !== undefined && item.id !== null && String(item.id).trim() !== "") {
      return demoSend("PUT", `/admin/menu/${encodeURIComponent(item.id)}`, item);
    }
    return demoSend("POST", "/admin/menu", item);
  },

  updateItemStock(id, val, isAbsolute = false) {
    const payload =
      val === null
        ? { notDecided: true, absolute: true }
        : isAbsolute
          ? { stock: val, absolute: true }
          : { delta: val, absolute: false };
    return demoSend("PATCH", `/admin/menu/${encodeURIComponent(id)}/stock`, payload);
  },

  toggleItemAvailability(id, available) {
    return demoSend("PATCH", `/admin/menu/${encodeURIComponent(id)}/availability`, { available });
  },

  deleteMenuItem(id) {
    return demoSend("DELETE", `/admin/menu/${encodeURIComponent(id)}`);
  },

  getCategories() {
    return demoGet("/admin/categories");
  },

  addCategory(label) {
    return demoSend("POST", "/admin/categories", { label });
  },

  deleteCategory(slug) {
    return demoSend("DELETE", `/admin/categories/${encodeURIComponent(slug)}`);
  },

  getBusinessInfo() {
    return demoGet("/admin/business");
  },

  saveBusinessInfo(biz) {
    return demoSend("PUT", "/admin/business", biz);
  },

  getSettings() {
    return demoGet("/admin/settings");
  },

  saveSettingsSection(key, data) {
    return demoSend("PUT", "/admin/settings", { [key]: data });
  },

  async getReviews() {
    const rows = (await demoGet("/admin/reviews")) || [];
    return rows.map((r) => ({
      id: r.id,
      author: r.reviewerName || r.author || "Guest",
      occasion: r.reviewerCity || r.occasion || "Verified Guest",
      rating: Number(r.stars ?? r.rating ?? 5),
      quote: r.text || r.quote || "",
      approved: Boolean(r.approved)
    }));
  },

  toggleReviewApproval(id, approved) {
    return demoSend("PATCH", `/admin/reviews/${encodeURIComponent(id)}/approval`, { approved });
  },

  deleteReview(id) {
    return demoSend("DELETE", `/admin/reviews/${encodeURIComponent(id)}`);
  },

  async changePassword() {
    throw new Error("Password changes are disabled in live demo mode.");
  }
};
