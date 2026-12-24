/* ==========================================================================
   Crème & Crumb — Admin Console UI Controller
   ========================================================================== */

let _orders = [];
let _menu = [];
let _categories = [];
let _settings = null;
let _reviews = [];
let _activeOrderFilter = "all";
let _activeMenuFilter = "all";

/* ── Live Order Alerts: Browser Tab Counter + Patisserie Bell Chime ── */
let BASE_ADMIN_TITLE = "Bakery Atelier — Demo Admin";
let _knownOrderIds = null;
let _orderSoundEnabled = localStorage.getItem("cc_admin_sound") !== "off";
let _audioCtx = null;

function ensureAudioContext() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!_audioCtx) _audioCtx = new AudioCtx();
    if (_audioCtx.state === "suspended") _audioCtx.resume();
    return _audioCtx;
  } catch {
    return null;
  }
}

// Warm French Patisserie Shop-Door Bell / Music-Box Chime (G5 -> B5 -> D6 -> G6 sparkle)
function playBakeryOrderChime(force = false) {
  if (!force && !_orderSoundEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;
  const notes = [
    { freq: 783.99, time: 0.0, dur: 0.55, vol: 0.16 },   // G5
    { freq: 987.77, time: 0.11, dur: 0.55, vol: 0.15 },  // B5
    { freq: 1174.66, time: 0.22, dur: 0.65, vol: 0.16 }, // D6
    { freq: 1567.98, time: 0.34, dur: 1.05, vol: 0.18 }  // G6 (sparkling shop bell peak)
  ];

  notes.forEach((n) => {
    // Primary bell body (pure sine)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(n.freq, now + n.time);
    gain1.gain.setValueAtTime(0.0001, now + n.time);
    gain1.gain.exponentialRampToValueAtTime(n.vol, now + n.time + 0.015);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now + n.time);
    osc1.stop(now + n.time + n.dur + 0.05);

    // Delicate metallic shimmer overtone (2x harmonic)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(n.freq * 2, now + n.time);
    gain2.gain.setValueAtTime(0.0001, now + n.time);
    gain2.gain.exponentialRampToValueAtTime(n.vol * 0.28, now + n.time + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur * 0.6);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + n.time);
    osc2.stop(now + n.time + n.dur * 0.65);
  });
}

function updateBrowserTabNotification(pendingCount, justArrived = false) {
  const n = Number(pendingCount) || 0;
  if (n > 0) {
    document.title = justArrived
      ? `(${n}) 🔔 New Order! — ${BASE_ADMIN_TITLE}`
      : `(${n}) ${BASE_ADMIN_TITLE}`;
  } else {
    document.title = BASE_ADMIN_TITLE;
  }
}

function syncSoundTogglePill() {
  const btn = document.getElementById("order-sound-toggle");
  if (!btn) return;
  btn.textContent = _orderSoundEnabled ? "🔔 Alerts ON" : "🔕 Alerts OFF";
  btn.classList.toggle("is-muted", !_orderSoundEnabled);
}

let _orderPollTimer = null;
async function pollForNewOrders() {
  if (!getToken()) return;
  try {
    const latest = await AdminApi.getOrders();
    if (!Array.isArray(latest)) return;

    const pendingCount = latest.filter((o) => o.status !== "completed").length;
    if (_knownOrderIds === null) {
      _knownOrderIds = new Set(latest.map((o) => String(o.id)));
      updateBrowserTabNotification(pendingCount, false);
      return;
    }

    const arrived = latest.filter((o) => !_knownOrderIds.has(String(o.id)));
    if (arrived.length > 0) {
      arrived.forEach((o) => _knownOrderIds.add(String(o.id)));
      playBakeryOrderChime(false);
      updateBrowserTabNotification(pendingCount, true);
      const first = arrived[0];
      showToast(`🔔 New ${first.type || "Order"} #${first.orderCode || first.id} from ${first.customerName || "Guest"}!`);
      await refreshAll();
    } else {
      updateBrowserTabNotification(pendingCount, false);
    }
  } catch {
    // ignore transient polling errors
  }
}

/* ── Helpers ── */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function resolveImgPath(src) {
  if (!src) return "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg";
  if (/^(https?:|data:|\/|\.\.\/)/i.test(src)) return src;
  return "../" + src;
}

let _toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("cc-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove("show"), 3100);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("open");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("open");
}

/* ── Login Page ── */
function initLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return;

  if (getToken()) {
    location.href = "dashboard.html";
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = document.getElementById("login-error");
    const email = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const btn = form.querySelector('button[type="submit"]');

    btn.disabled = true;
    btn.textContent = "Signing in…";
    if (errBox) errBox.style.display = "none";

    try {
      const { token } = await AdminApi.login(email, password);
      setToken(token);
      location.href = "dashboard.html";
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.style.display = "flex";
      }
      btn.disabled = false;
      btn.textContent = "Sign in to Console →";
    }
  });
}

function togglePassword() {
  const input = document.getElementById("password");
  const icon = document.getElementById("eyeIcon");
  if (!input || !icon) return;
  const btn = icon.closest("button");
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  icon.innerHTML = isHidden
    ? '<path d="M3 3l18 18"/><path d="M10.6 5.2A10.6 10.6 0 0 1 12 5c7 0 10.5 7 10.5 7a13.5 13.5 0 0 1-3.15 4.15M6.5 6.6C3.6 8.4 1.5 12 1.5 12s3.5 7 10.5 7c1.6 0 3-.3 4.25-.85"/><path d="M9.5 9.9a3.2 3.2 0 0 0 4.6 4.5"/>'
    : '<path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3.2"/>';
  if (btn) btn.setAttribute("aria-pressed", isHidden ? "true" : "false");
}

/* ── Panel Navigation ── */
function showPanel(panelId) {
  document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
  const target = document.getElementById("panel-" + panelId);
  if (target) target.classList.add("active");

  document.querySelectorAll(".admin-nav a[data-panel]").forEach((a) => {
    a.classList.toggle("active", a.dataset.panel === panelId);
  });

  const titles = {
    dashboard: "Dashboard",
    orders: "Orders & Requests",
    customers: "Customer History",
    inventory: "Cake Inventory",
    menu: "Menu Editor",
    catering: "Catering & Events",
    "custom-cake": "Custom Cake Builder",
    cakebox: "Cake Box & Offers",
    faqs: "FAQ Manager",
    business: "Business & Socials",
    reviews: "Customer Reviews"
  };
  setText("panel-title", titles[panelId] || "Atelier Console");

  // Close mobile sidebar drawer after choosing a panel
  closeMobileSidebar();
}

function closeMobileSidebar() {
  document.getElementById("admin-sidebar")?.classList.remove("mobile-open");
  document.getElementById("sidebar-backdrop")?.classList.remove("open");
}

/* ── Status & Type Badges ── */
function renderStatusBadge(status) {
  if (status === "completed") return '<span class="badge completed">Completed</span>';
  return '<span class="badge pending">Pending</span>';
}

function renderTypeBadge(type) {
  if (type === "Custom Cake") return '<span class="badge type-custom">Custom Cake</span>';
  if (type === "Catering / B2B") return '<span class="badge type-catering">Catering / B2B</span>';
  if (type === "Takeaway") return '<span class="badge type-box">Takeaway</span>';
  return '<span class="badge type-box">Cake Box</span>';
}

function renderStockBadge(stock, available) {
  if (!available) return '<span class="badge out">Hidden</span>';
  if (stock === null || stock === undefined) return '<span class="badge neutral">Not Decided</span>';
  if (stock <= 0) return '<span class="badge out">Sold Out</span>';
  if (stock <= 3) return '<span class="badge low">Low Stock</span>';
  return '<span class="badge completed">In Stock</span>';
}

function getCategoryLabelBySlug(slug, fallbackLabel) {
  const match = _categories.find((c) => c.slug === slug);
  return match ? match.label : (fallbackLabel || AdminApi.getCategoryLabel(slug));
}

/* ── Load All Data ── */
async function refreshAll() {
  if (!getToken()) {
    goToLogin();
    return;
  }
  try {
    const [summary, orders, menu, categories, settings, business, reviews] = await Promise.all([
      AdminApi.getDashboardSummary(),
      AdminApi.getOrders(),
      AdminApi.getMenuCatalog(),
      AdminApi.getCategories(),
      AdminApi.getSettings(),
      AdminApi.getBusinessInfo(),
      AdminApi.getReviews()
    ]);

    _orders = orders;
    if (_knownOrderIds === null) {
      _knownOrderIds = new Set(orders.map((o) => String(o.id)));
    } else {
      orders.forEach((o) => _knownOrderIds.add(String(o.id)));
    }
    const pendingCount = orders.filter((o) => o.status !== "completed").length;
    updateBrowserTabNotification(pendingCount, false);

    _menu = menu;
    _categories = Array.isArray(categories) && categories.length ? categories : [];
    _settings = settings || JSON.parse(JSON.stringify(AdminApi.DEFAULT_SETTINGS));
    _reviews = reviews;

    // Reset active filter if the previously selected category was removed
    if (
      _activeMenuFilter !== "all" &&
      _activeMenuFilter !== "seasonal-cakes" &&
      !_categories.some((c) => c.slug === _activeMenuFilter)
    ) {
      _activeMenuFilter = "all";
    }

    renderDashboard(summary);
    renderOrdersTable();
    renderCustomerHistory();
    renderInventoryTable();
    renderMenuCategoryControls();
    renderMenuEditor();
    renderCategoriesManageList();
    if (business && business.businessName) {
      const bName = business.businessName;
      BASE_ADMIN_TITLE = `${bName} — Atelier Admin`;
      setText("admin-brand-name", bName);
      const initials = bName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "BK";
      setText("admin-avatar", initials);
      updateBrowserTabNotification(pendingCount, false);
    }
    populateBusinessForm(business);
    populateAllStorefrontSettings(_settings);
    renderReviews();
  } catch (err) {
    if (err?.message === "Session expired" || err?.message === "Not logged in") return;
    console.error("Dashboard load failed:", err);
    showToast("Could not reach backend — make sure Spring Boot is running on localhost:8080.");
  }
}

/* ── 1. Dashboard Renderer ── */
function renderDashboard(s) {
  const pendingTotal = (s.pendingOrders || 0) + (s.bakingOrders || 0);
  setText("dash-total-orders", s.totalOrders);
  setText("dash-pending", pendingTotal);
  setText("dash-pending-sub", pendingTotal === 1 ? "1 order awaiting fulfillment" : `${pendingTotal} orders awaiting fulfillment`);
  setText("dash-revenue", "$" + Math.round(s.totalRevenue).toLocaleString());
  const avgEl = document.getElementById("dash-avg-order");
  if (avgEl) {
    avgEl.innerHTML = `Avg. <span class="money-val-soft">$${Math.round(s.avgOrderValue).toLocaleString()}</span> / order`;
  }
  setText("dash-stock", s.totalStockUnits);
  setText("dash-low-stock", `${s.lowStockCount} low / out of stock`);
  setText("dash-menu-count", s.activeMenuCount);
  setText("dash-complete-rate", Math.round(s.completionRate) + "%");
  setText("dash-pending-reviews", s.pendingReviewCount);

  // Sidebar badges
  const orderBadge = document.getElementById("orders-badge");
  if (orderBadge) {
    const activeCount = s.pendingOrders + s.bakingOrders;
    orderBadge.textContent = activeCount;
    orderBadge.style.display = activeCount > 0 ? "inline-block" : "none";
  }

  const lowBadge = document.getElementById("lowstock-badge");
  if (lowBadge) {
    lowBadge.textContent = s.lowStockCount;
    lowBadge.style.display = s.lowStockCount > 0 ? "inline-block" : "none";
  }

  const revBadge = document.getElementById("reviews-badge");
  if (revBadge) {
    revBadge.textContent = s.pendingReviewCount;
    revBadge.style.display = s.pendingReviewCount > 0 ? "inline-block" : "none";
  }

  // Recent Orders table
  const tbody = document.getElementById("recent-orders-body");
  if (tbody) {
    if (!s.recentOrders.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--ink-400)">No orders yet. Place a test order from the storefront!</td></tr>';
    } else {
      tbody.innerHTML = s.recentOrders
        .map(
          (o) => `
          <tr>
            <td><strong>#${escapeHtml(o.orderCode || o.id)}</strong></td>
            <td>${escapeHtml(o.customerName)}</td>
            <td>${renderTypeBadge(o.type)}</td>
            <td>${escapeHtml(o.eventDate || "—")}</td>
            <td><strong class="money-val">$${Number(o.total || 0).toLocaleString()}</strong></td>
            <td>${renderStatusBadge(o.status)}</td>
          </tr>`
        )
        .join("");
    }
  }

  // Channel Revenue Breakdown
  const breakdownEl = document.getElementById("channel-breakdown");
  if (breakdownEl) {
    const entries = Object.entries(s.revenueByType || {});
    const maxVal = Math.max(1, ...entries.map(([, v]) => v));
    breakdownEl.innerHTML = entries
      .map(([label, amount]) => {
        const pct = Math.round((amount / maxVal) * 100);
        return `
          <div>
            <div class="bar-row-head">
              <strong>${escapeHtml(label)}</strong>
              <span class="money-val">$${Math.round(amount).toLocaleString()}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join("");
  }
}

/* ── 2. Orders Table ── */
function summarizeItems(order) {
  const items = order.items || [];
  if (!items.length) return "—";
  return items
    .map((i) => `${escapeHtml(i.name)} <small>(${escapeHtml(i.sizeLabel || "Std")} × ${i.qty || 1})</small>`)
    .join("<br/>");
}

function renderOrdersTable() {
  const tbody = document.getElementById("orders-body");
  if (!tbody) return;
  const query = (document.getElementById("order-search")?.value || "").trim().toLowerCase();

  const filtered = _orders.filter((o) => {
    const normalizedStatus = o.status === "completed" ? "completed" : "pending";
    const filterMatch =
      _activeOrderFilter === "all" ||
      normalizedStatus === _activeOrderFilter ||
      o.type === _activeOrderFilter;
    if (!filterMatch) return false;
    if (!query) return true;
    const hay = [
      o.id,
      o.customerName,
      o.email,
      o.phone,
      o.type,
      o.notes,
      ...(o.items || []).map((i) => i.name)
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(query);
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:36px;color:var(--ink-400)">No matching orders found.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (o) => `
      <tr>
        <td><strong>#${escapeHtml(o.orderCode || o.id)}</strong><br/><small>${o.submittedAt ? new Date(o.submittedAt).toLocaleDateString() : ""}</small></td>
        <td><strong>${escapeHtml(o.customerName)}</strong><br/><small>${escapeHtml([o.phone ? `📞 ${o.phone}` : "", o.email].filter(Boolean).join(" · ") || "Walk-in / Online")}</small></td>
        <td>${renderTypeBadge(o.type)}</td>
        <td style="min-width:210px">${summarizeItems(o)}</td>
        <td>${escapeHtml(o.eventDate || "Next Available")}</td>
        <td><strong class="money-val">$${Number(o.total || 0).toLocaleString()}</strong></td>
        <td>${renderStatusBadge(o.status)}</td>
        <td style="white-space:nowrap">
          ${
            o.status !== "completed"
              ? `<button class="action-btn confirm" onclick="changeOrderStatus('${escapeHtml(o.id)}','completed')">✓ Complete</button>`
              : `<button class="action-btn reopen" onclick="changeOrderStatus('${escapeHtml(o.id)}','pending')">↺ Reopen</button>`
          }
          <button class="action-btn delete" onclick="removeOrder('${escapeHtml(o.id)}')">Delete</button>
        </td>
      </tr>
      ${
        o.notes
          ? `<tr class="order-note-row"><td></td><td colspan="7"><strong>Note / Ribbon Card:</strong> ${escapeHtml(o.notes)}</td></tr>`
          : ""
      }`
    )
    .join("");
}

async function changeOrderStatus(id, status) {
  await AdminApi.updateOrderStatus(id, status);
  await refreshAll();
  const labels = { completed: "marked Completed", pending: "reopened" };
  showToast(`Order #${id} ${labels[status] || "updated"}.`);
}

async function removeOrder(id) {
  if (!confirm(`Delete order #${id}? This cannot be undone.`)) return;
  await AdminApi.deleteOrder(id);
  await refreshAll();
  showToast(`Order #${id} deleted.`);
}

function exportOrdersCsv() {
  const headers = ["Order ID", "Type", "Customer", "Phone", "Email", "Event Date", "Status", "Total ($)", "Items", "Notes"];
  const rows = _orders.map((o) => [
    o.orderCode || o.id,
    o.type,
    o.customerName,
    o.phone || "",
    o.email || "",
    o.eventDate || "",
    o.status === "completed" ? "completed" : "pending",
    o.total || 0,
    (o.items || []).map((i) => `${i.name} (${i.sizeLabel}) x${i.qty}`).join("; "),
    o.notes || ""
  ]);
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `creme-and-crumb-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Orders exported to CSV.");
}

/* ── 2b. Customer History Directory ── */
function buildCustomerHistoryList() {
  const byKey = new Map();

  _orders.forEach((o) => {
    const rawName = (o.customerName || "Guest").trim();
    const rawPhone = (o.phone || "").trim();
    const rawEmail = (o.email || "").trim();
    const phoneDigits = rawPhone.replace(/\D/g, "");
    const key = phoneDigits.length >= 6
      ? `phone:${phoneDigits}`
      : rawEmail
        ? `email:${rawEmail.toLowerCase()}`
        : `name:${rawName.toLowerCase()}`;

    if (!byKey.has(key)) {
      byKey.set(key, {
        name: rawName,
        phone: rawPhone,
        email: rawEmail,
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: 0,
        lastOrderDisplay: "—",
        cakes: []
      });
    }

    const rec = byKey.get(key);
    if (!rec.phone && rawPhone) rec.phone = rawPhone;
    if (!rec.email && rawEmail) rec.email = rawEmail;
    if (rec.name === "Guest" && rawName) rec.name = rawName;

    rec.orderCount += 1;
    rec.totalSpent += Number(o.total || 0);

    const ts = o.submittedAt ? new Date(o.submittedAt).getTime() : 0;
    const dateLabel = o.submittedAt
      ? new Date(o.submittedAt).toLocaleDateString()
      : (o.eventDate || "—");
    if (ts >= rec.lastOrderAt) {
      rec.lastOrderAt = ts;
      rec.lastOrderDisplay = dateLabel;
    }

    const orderCode = o.orderCode || o.id;
    const items = Array.isArray(o.items) && o.items.length
      ? o.items
      : [{ name: o.type || "Cake Order", sizeLabel: "", qty: 1 }];

    items.forEach((it) => {
      rec.cakes.push({
        name: it.name || "Cake",
        sizeLabel: it.sizeLabel || "",
        qty: it.qty || 1,
        orderCode,
        dateLabel
      });
    });
  });

  return Array.from(byKey.values()).sort((a, b) => b.lastOrderAt - a.lastOrderAt || b.orderCount - a.orderCount);
}

function renderCustomerHistory() {
  const tbody = document.getElementById("customers-body");
  if (!tbody) return;

  const allCustomers = buildCustomerHistoryList();
  const repeatCount = allCustomers.filter((c) => c.orderCount >= 2).length;
  const totalSpend = allCustomers.reduce((sum, c) => sum + c.totalSpent, 0);

  setText("cust-total-count", allCustomers.length);
  setText("cust-repeat-count", repeatCount);
  setText("cust-total-orders", _orders.length);
  setText("cust-total-spend", "$" + Math.round(totalSpend).toLocaleString());

  const query = (document.getElementById("customer-search")?.value || "").trim().toLowerCase();
  const filtered = allCustomers.filter((c) => {
    if (!query) return true;
    const hay = [
      c.name,
      c.phone,
      c.email,
      ...c.cakes.map((k) => `${k.name} ${k.sizeLabel} ${k.orderCode}`)
    ].join(" ").toLowerCase();
    return hay.includes(query);
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:36px;color:var(--ink-400)">No customer history found yet.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map((c) => {
      const phoneHtml = c.phone
        ? `<a class="cust-phone-link" href="tel:${escapeHtml(c.phone.replace(/[^\d+]/g, ""))}">📞 ${escapeHtml(c.phone)}</a>`
        : '<span style="color:var(--ink-400)">No phone listed</span>';
      const emailHtml = c.email ? `<br/><small style="color:var(--ink-400)">${escapeHtml(c.email)}</small>` : "";
      const cakesHtml = c.cakes
        .map(
          (k) => `
            <div class="cust-cake-entry">
              <strong>${escapeHtml(k.name)}</strong>
              <span class="cust-cake-meta">${k.sizeLabel ? `${escapeHtml(k.sizeLabel)} · ` : ""}×${k.qty} · #${escapeHtml(k.orderCode)} (${escapeHtml(k.dateLabel)})</span>
            </div>`
        )
        .join("");

      return `
        <tr>
          <td>
            <strong>${escapeHtml(c.name)}</strong>
            ${c.orderCount >= 2 ? '<span class="cust-repeat-pill">Repeat</span>' : ""}
          </td>
          <td style="white-space:nowrap">${phoneHtml}${emailHtml}</td>
          <td style="min-width:260px"><div class="cust-cake-list">${cakesHtml}</div></td>
          <td><strong>${c.orderCount}</strong></td>
          <td><strong class="money-val">$${Math.round(c.totalSpent).toLocaleString()}</strong></td>
          <td style="white-space:nowrap">${escapeHtml(c.lastOrderDisplay)}</td>
        </tr>`;
    })
    .join("");
}

function exportCustomersCsv() {
  const customers = buildCustomerHistoryList();
  const headers = ["Customer Name", "Phone Number", "Email", "Orders Count", "Total Spent ($)", "Last Order Date", "Cakes Ordered"];
  const rows = customers.map((c) => [
    c.name,
    c.phone || "",
    c.email || "",
    c.orderCount,
    Math.round(c.totalSpent),
    c.lastOrderDisplay,
    c.cakes.map((k) => `${k.name}${k.sizeLabel ? ` (${k.sizeLabel})` : ""} x${k.qty} [#${k.orderCode}]`).join("; ")
  ]);
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `creme-and-crumb-customers-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Customer history exported to CSV.");
}

/* ── 3. Cake Inventory & Stock Table ── */
function renderInventoryTable() {
  const tbody = document.getElementById("inventory-body");
  if (!tbody) return;
  const q = (document.getElementById("inventory-search")?.value || "").trim().toLowerCase();

  const items = _menu.filter(
    (m) => !q || m.name.toLowerCase().includes(q) || (m.categoryLabel || "").toLowerCase().includes(q)
  );

  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--ink-400)">No matching inventory items.</td></tr>';
    return;
  }

  tbody.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>
          <div class="inv-item-cell">
            <img class="inv-thumb" src="${resolveImgPath(item.image)}" alt="${escapeHtml(item.name)}" />
            <div>
              <strong>${escapeHtml(item.name)}</strong><br/>
              <small>${item.seasonalCake ? `✦ Seasonal (${escapeHtml(getSeasonalTypeLabel(item.seasonalType))})` : ""}${item.seasonalCake && item.featuredIn4x4 ? " · " : ""}${item.featuredIn4x4 ? "4×4 Grid" : item.seasonalCake ? "" : "Category Menu"}</small>
            </div>
          </div>
        </td>
        <td>${escapeHtml(getCategoryLabelBySlug(item.category, item.categoryLabel))}</td>
        <td><strong class="money-val">$${item.price}</strong>${item.wholePrice ? ` <small>/ <span class="money-val-soft">$${item.wholePrice}</span> whole</small>` : ""}</td>
        <td>
          <div class="stock-stepper">
            <button type="button" onclick="adjustStock('${escapeHtml(item.id)}', -1)" aria-label="Decrease stock">−</button>
            <span style="${item.stock == null ? "font-size:11px;min-width:68px;color:var(--violet)" : ""}">${item.stock == null ? "Not Decided" : item.stock}</span>
            <button type="button" onclick="adjustStock('${escapeHtml(item.id)}', 1)" aria-label="Increase stock">+</button>
          </div>
        </td>
        <td>${renderStockStatusToggle(item)}</td>
        <td>
          <label class="toggle-switch" title="Show or hide on storefront">
            <input type="checkbox" ${item.available ? "checked" : ""} onchange="toggleAvailability('${escapeHtml(item.id)}', this.checked)" />
            <span class="toggle-slider"></span>
          </label>
        </td>
        <td>
          <button type="button" class="action-btn" onclick="openMenuItemModal('${escapeHtml(item.id)}')">Edit</button>
        </td>
      </tr>`
    )
    .join("");
}

const _lastStockById = {};

function renderStockStatusToggle(item) {
  const isNotDecided = item.stock === null || item.stock === undefined;
  const stock = isNotDecided ? null : Number(item.stock);
  const inStock = isNotDecided || stock > 0;
  const stateClass = isNotDecided ? "is-nd" : !inStock ? "is-out" : stock <= 3 ? "is-low" : "";
  const label = isNotDecided ? "Not Decided" : !inStock ? "Sold Out" : stock <= 3 ? "Low Stock" : "In Stock";
  return `
    <label class="stock-toggle-bar ${stateClass}" title="${inStock ? "Click to mark Sold Out (stock = 0)" : "Click to mark back In Stock"}">
      <span class="toggle-switch">
        <input type="checkbox" ${inStock ? "checked" : ""} onchange="toggleStockStatus('${escapeHtml(item.id)}', this.checked)" />
        <span class="toggle-slider"></span>
      </span>
      <span>${label}</span>
    </label>
  `;
}

async function toggleStockStatus(id, markInStock) {
  const current = _menu.find((m) => String(m.id) === String(id));
  if (markInStock) {
    const prev = _lastStockById[id];
    const restored = prev === "not_decided" ? null : (prev && prev > 0 ? prev : 6);
    await AdminApi.updateItemStock(id, restored, true);
    await refreshAll();
    showToast(restored === null ? "Restored to Not Decided stock." : `Marked back in stock (${restored} units).`);
  } else {
    if (current) {
      if (current.stock === null || current.stock === undefined) {
        _lastStockById[id] = "not_decided";
      } else if (Number(current.stock) > 0) {
        _lastStockById[id] = Number(current.stock);
      }
    }
    await AdminApi.updateItemStock(id, 0, true);
    await refreshAll();
    showToast("Marked as Sold Out (0 stock).");
  }
}

async function adjustStock(id, delta) {
  await AdminApi.updateItemStock(id, delta, false);
  await refreshAll();
}

async function toggleAvailability(id, available) {
  await AdminApi.toggleItemAvailability(id, available);
  await refreshAll();
  showToast(available ? "Item is now live on storefront." : "Item hidden from storefront.");
}

/* ── 4. Menu Editor, Dynamic Categories & Modal ── */
function getSeasonalTypeLabel(type) {
  const map = {
    floral: "Floral & Fruit",
    nutty: "Nutty & Rich",
    celebration: "Celebration"
  };
  return map[type] || "Floral & Fruit";
}

function renderMenuCategoryControls(selectedSlug = null) {
  const filterWrap = document.getElementById("menu-cat-filters");
  if (filterWrap) {
    const fixed = [
      { slug: "all", label: "All Items" },
      { slug: "seasonal-cakes", label: "✦ Seasonal Showcase" }
    ];
    const allPills = [
      ...fixed,
      ..._categories.map((c) => ({ slug: c.slug, label: c.label }))
    ];
    filterWrap.innerHTML = allPills
      .map(
        (p) =>
          `<button type="button" class="filter-pill ${_activeMenuFilter === p.slug ? "active" : ""}" data-menu-filter="${escapeHtml(p.slug)}">${escapeHtml(p.label)}</button>`
      )
      .join("");
  }

  const select = document.getElementById("edit-item-category");
  if (select) {
    const prev = selectedSlug ?? select.value;
    select.innerHTML = _categories
      .map((c) => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.label)}</option>`)
      .join("");
    if (prev && _categories.some((c) => c.slug === prev)) {
      select.value = prev;
    } else if (prev) {
      // Preserve an existing item's archived category slug if its category was removed
      const opt = document.createElement("option");
      opt.value = prev;
      opt.textContent = getCategoryLabelBySlug(prev);
      select.appendChild(opt);
      select.value = prev;
    }
  }
}

function openCategoriesModal() {
  renderCategoriesManageList();
  const input = document.getElementById("new-category-name");
  if (input) input.value = "";
  openModal("categories-modal");
}

function renderCategoriesManageList() {
  const wrap = document.getElementById("categories-manage-list");
  if (!wrap) return;
  if (!_categories.length) {
    wrap.innerHTML = '<div style="text-align:center;color:var(--ink-400);padding:16px">No categories yet.</div>';
    return;
  }
  const canDelete = _categories.length > 1;
  wrap.innerHTML = _categories
    .map((c) => {
      const count = _menu.filter((m) => m.category === c.slug).length;
      return `
        <div class="cat-manage-row">
          <div class="cat-manage-meta">
            <strong>${escapeHtml(c.label)}</strong>
            <small>${count} item${count === 1 ? "" : "s"} in menu</small>
          </div>
          <button type="button" class="action-btn delete" ${canDelete ? "" : "disabled title='Keep at least one category'"} onclick="handleDeleteCategory('${escapeHtml(c.id)}', '${escapeHtml(c.label)}', ${count})">Remove</button>
        </div>
      `;
    })
    .join("");
}

async function handleDeleteCategory(id, label, itemCount) {
  const extra = itemCount > 0
    ? `\n\n(${itemCount} existing item${itemCount === 1 ? "" : "s"} will still appear under "All Menu" until you move them to another category.)`
    : "";
  if (!confirm(`Remove category "${label}" from the menu and storefront?${extra}`)) return;
  try {
    await AdminApi.deleteCategory(id);
    await refreshAll();
    showToast(`Removed category "${label}" ✿`);
  } catch (err) {
    showToast(err.message || "Could not remove category.");
  }
}

function syncStockNotDecidedInput() {
  const check = document.getElementById("edit-item-stock-not-decided");
  const input = document.getElementById("edit-item-stock");
  if (!check || !input) return;
  const isNd = check.checked;
  input.disabled = isNd;
  input.required = !isNd;
  if (isNd) {
    input.dataset.prevStock = input.value || "8";
    input.value = "";
    input.placeholder = "Not Decided";
  } else {
    input.placeholder = "e.g. 8";
    if (!input.value) input.value = input.dataset.prevStock || "8";
  }
}

function renderMenuEditor() {
  const grid = document.getElementById("menu-editor-grid");
  if (!grid) return;

  const activeSeasonalCount = _menu.filter((m) => m.available !== false && m.seasonalCake).length;
  const banner = document.getElementById("seasonal-status-banner");
  if (banner) {
    banner.textContent =
      activeSeasonalCount > 0
        ? `✦ Seasonal Cakes section is LIVE on storefront (${activeSeasonalCount} active seasonal cake${activeSeasonalCount === 1 ? "" : "s"})`
        : "Seasonal Cakes section is currently HIDDEN on storefront (no active seasonal cakes — header 'Cakes' links straight to Daily Menu)";
  }

  const list =
    _activeMenuFilter === "all"
      ? _menu
      : _activeMenuFilter === "seasonal-cakes"
        ? _menu.filter((m) => m.seasonalCake)
        : _menu.filter((m) => m.category === _activeMenuFilter);

  if (!list.length) {
    grid.innerHTML = '<div class="settings-card" style="grid-column:1/-1;text-align:center;color:var(--ink-400)">No items in this category yet. Click "+ Add Menu Item" to create one.</div>';
    return;
  }

  grid.innerHTML = list
    .map(
      (item) => `
      <article class="catalog-card ${item.available ? "" : "is-hidden-item"}">
        <div class="catalog-media">
          <img src="${resolveImgPath(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          <span class="catalog-cat-tag">${escapeHtml(getCategoryLabelBySlug(item.category, item.categoryLabel))}</span>
          <span class="catalog-stock-tag">${renderStockBadge(item.stock, item.available)}</span>
        </div>
        <div class="catalog-body">
          <div class="catalog-title-row">
            <h3 class="catalog-name">${escapeHtml(item.name)}</h3>
            <span class="catalog-price">$${item.price}</span>
          </div>
          <p class="catalog-desc">${escapeHtml(item.desc)}</p>
          <div class="catalog-tags">
            ${
              item.seasonalCake
                ? `<span class="seasonal-chip">✦ Seasonal · ${escapeHtml(getSeasonalTypeLabel(item.seasonalType))}</span>`
                : ""
            }
            ${(item.tags || [])
              .map((t) => `<span class="diet-chip ${t.toLowerCase()}">${escapeHtml(t)}</span>`)
              .join("")}
            <span class="diet-chip" style="background:var(--bg-canvas)">Stock: ${item.stock == null ? "Not Decided" : item.stock}</span>
          </div>
          <div class="catalog-actions">
            <button type="button" class="btn btn-soft btn-sm" onclick="openMenuItemModal('${escapeHtml(item.id)}')">Edit Item</button>
            <button type="button" class="btn btn-ghost btn-sm" style="color:var(--red)" onclick="removeMenuItem('${escapeHtml(item.id)}')">Delete</button>
          </div>
        </div>
      </article>`
    )
    .join("");
}

function updateEditImagePreview(path) {
  const preview = document.getElementById("edit-image-preview");
  if (preview) preview.src = resolveImgPath(path);
}

function syncSeasonalOptionsBox() {
  const isSeasonal = Boolean(document.getElementById("edit-item-seasonal")?.checked);
  const box = document.getElementById("seasonal-options-box");
  if (box) box.hidden = !isSeasonal;
}

function buildImagePicker(selectedPath) {
  const picker = document.getElementById("image-picker-grid");
  if (!picker) return;
  picker.innerHTML = AdminApi.STUDIO_IMAGES.map(
    (img) => `
    <button type="button" class="img-pick-btn ${img === selectedPath ? "selected" : ""}" data-img="${img}" aria-label="Select studio photo">
      <img src="${resolveImgPath(img)}" alt="" />
    </button>`
  ).join("");

  picker.querySelectorAll(".img-pick-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("edit-item-image").value = btn.dataset.img;
      updateEditImagePreview(btn.dataset.img);
      picker.querySelectorAll(".img-pick-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
    });
  });
}

function openMenuItemModal(itemId = null) {
  const item = itemId ? _menu.find((m) => String(m.id) === String(itemId)) : null;
  setText("menu-modal-eyebrow", item ? "Edit Menu & Inventory" : "New Patisserie Item");
  setText("menu-modal-title", item ? `Edit ${item.name}` : "Add Menu Item");

  document.getElementById("edit-item-id").value = item ? item.id : "";
  document.getElementById("edit-item-name").value = item ? item.name : "";
  const defaultCatSlug = _categories[0]?.slug || "slices";
  renderMenuCategoryControls(item ? item.category : defaultCatSlug);
  const inlineRow = document.getElementById("inline-new-cat-row");
  if (inlineRow) inlineRow.hidden = true;
  const inlineInput = document.getElementById("inline-new-cat-input");
  if (inlineInput) inlineInput.value = "";

  document.getElementById("edit-item-price").value = item ? item.price : 12;
  const isNotDecided = item ? (item.stock === null || item.stock === undefined) : false;
  const stockCheck = document.getElementById("edit-item-stock-not-decided");
  const stockInput = document.getElementById("edit-item-stock");
  if (stockCheck) stockCheck.checked = isNotDecided;
  if (stockInput) stockInput.value = isNotDecided ? "" : (item ? item.stock : 8);
  syncStockNotDecidedInput();
  document.getElementById("edit-item-desc").value = item ? item.desc : "";
  const imgVal = item ? item.image : "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg";
  document.getElementById("edit-item-image").value = imgVal;
  updateEditImagePreview(imgVal);
  setText("cloudinary-upload-status", "");
  const fileIn = document.getElementById("cloudinary-file-input");
  if (fileIn) fileIn.value = "";
  document.getElementById("edit-item-featured").checked = item ? Boolean(item.featuredIn4x4) : true;

  // Seasonal showcase fields
  document.getElementById("edit-item-seasonal").checked = item ? Boolean(item.seasonalCake) : false;
  document.getElementById("edit-item-seasonal-type").value = item?.seasonalType || "floral";
  document.getElementById("edit-item-servings").value = item?.servings || "Serves 8–10";
  document.getElementById("edit-item-badge").value = item?.badgeText || "Seasonal";
  syncSeasonalOptionsBox();

  const tags = item?.tags || [];
  document.getElementById("tag-gf").checked = tags.includes("GF");
  document.getElementById("tag-nf").checked = tags.includes("NF");
  document.getElementById("tag-v").checked = tags.includes("V");

  const sizeLines = (item?.sizes || [{ label: "Standard", price: item ? item.price : 12 }])
    .map((s) => `${s.label} | ${s.price}`)
    .join("\n");
  document.getElementById("edit-item-sizes").value = sizeLines;

  buildImagePicker(imgVal);
  openModal("menu-item-modal");
}

async function removeMenuItem(id) {
  const item = _menu.find((m) => String(m.id) === String(id));
  if (!confirm(`Delete "${item?.name || "this item"}" from the menu?`)) return;
  await AdminApi.deleteMenuItem(id);
  await refreshAll();
  showToast("Menu item removed and storefront synced.");
}

/* ── 5. Business Info Form ── */
function populateBusinessForm(b) {
  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ""; };
  const promoCheck = document.getElementById("biz-promo-enabled");
  if (promoCheck) promoCheck.checked = Boolean(b.promoEnabled);
  setVal("biz-promo-text", b.promoText);
  setVal("biz-about", b.aboutSubtitle);
  setVal("biz-phone", b.phone);
  setVal("biz-email", b.email);
  setVal("biz-instagram", b.instagram);
  setVal("biz-delivery-fee", b.deliveryFee ?? 12);
  setVal("biz-addr1", b.addressLine1);
  setVal("biz-addr2", b.addressLine2);
  setVal("biz-hours-week", b.weekdayHours);
  setVal("biz-hours-end", b.weekendHours);
  setVal("biz-hours-closed", b.closedNote);
}

/* ── 7. Storefront Controls: Catering, Custom Cake, Cake Box, FAQs, Socials ── */
function populateAllStorefrontSettings(s) {
  if (!s) return;
  populateCateringForm(s.catering || AdminApi.DEFAULT_SETTINGS.catering);
  populateCustomCakeForm(s.customCake || AdminApi.DEFAULT_SETTINGS.customCake);
  populateCakeBoxForm(s.cakeBox || AdminApi.DEFAULT_SETTINGS.cakeBox);
  renderFaqsEditor(s.faqs || AdminApi.DEFAULT_SETTINGS.faqs);
  renderSocialsEditor(s.socials || AdminApi.DEFAULT_SETTINGS.socials);
}

/* 7a. Catering */
function syncCateringToggleUi() {
  const enabled = Boolean(document.getElementById("cat-set-enabled")?.checked);
  document.getElementById("catering-controls-wrap")?.classList.toggle("controls-dimmed", !enabled);
}

function populateCateringForm(c) {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
  const en = document.getElementById("cat-set-enabled");
  if (en) en.checked = c.enabled !== false;
  syncCateringToggleUi();
  setVal("cat-set-badge", c.badge);
  setVal("cat-set-cta", c.ctaLabel);
  setVal("cat-set-title", c.title);
  setVal("cat-set-desc", c.desc);
  const tEn = document.getElementById("cat-tasting-enabled");
  if (tEn) tEn.checked = c.tastingBoxEnabled !== false;
  setVal("cat-tasting-price", c.tastingBoxPrice ?? 42);
  setVal("cat-inquiry-types", (c.inquiryTypes || []).join("\n"));
  renderCateringHighlights(c.highlights || []);
}

function renderCateringHighlights(list) {
  const wrap = document.getElementById("catering-highlights-list");
  if (!wrap) return;
  wrap.innerHTML = list
    .map(
      (h, idx) => `
      <div class="builder-row" data-cat-hl-row>
        <input type="text" class="w-md" data-hl-title value="${escapeHtml(h.title || "")}" placeholder="Package name" />
        <input type="text" class="grow" data-hl-detail value="${escapeHtml(h.detail || "")}" placeholder="Details & starting price" />
        <button type="button" class="action-btn delete" onclick="this.closest('[data-cat-hl-row]').remove()">Remove</button>
      </div>`
    )
    .join("");
}

function collectCateringForm() {
  const highlights = Array.from(document.querySelectorAll("#catering-highlights-list [data-cat-hl-row]"))
    .map((row) => ({
      title: row.querySelector("[data-hl-title]")?.value.trim() || "",
      detail: row.querySelector("[data-hl-detail]")?.value.trim() || ""
    }))
    .filter((h) => h.title || h.detail);

  const inquiryTypes = (document.getElementById("cat-inquiry-types")?.value || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    enabled: Boolean(document.getElementById("cat-set-enabled")?.checked),
    badge: document.getElementById("cat-set-badge")?.value.trim() || "Office & B2B Partners",
    title: document.getElementById("cat-set-title")?.value.trim() || "Corporate Catering & Wholesale",
    desc: document.getElementById("cat-set-desc")?.value.trim() || "",
    ctaLabel: document.getElementById("cat-set-cta")?.value.trim() || "Inquire for Catering / Wholesale",
    tastingBoxEnabled: Boolean(document.getElementById("cat-tasting-enabled")?.checked),
    tastingBoxPrice: Math.max(1, parseInt(document.getElementById("cat-tasting-price")?.value, 10) || 42),
    highlights,
    inquiryTypes: inquiryTypes.length ? inquiryTypes : ["Corporate Catering"]
  };
}

/* 7b. Custom Cake Builder */
function syncCustomCakeToggleUi() {
  const enabled = Boolean(document.getElementById("cc-set-enabled")?.checked);
  document.getElementById("custom-cake-controls-wrap")?.classList.toggle("controls-dimmed", !enabled);
}

function populateCustomCakeForm(cc) {
  const en = document.getElementById("cc-set-enabled");
  if (en) en.checked = cc.enabled !== false;
  syncCustomCakeToggleUi();
  const lead = document.getElementById("cc-lead-days");
  if (lead) lead.value = cc.leadTimeDays ?? 3;
  const insc = document.getElementById("cc-allow-inscription");
  if (insc) insc.checked = cc.allowInscription !== false;

  renderCcPalettes(cc.palettes || []);
  renderCcSizes(cc.sizes || []);
  renderCcFlavors(cc.flavors || []);
}

function renderCcPalettes(palettes) {
  const wrap = document.getElementById("cc-palettes-list");
  if (!wrap) return;
  wrap.innerHTML = palettes
    .map(
      (p) => `
      <div class="builder-row" data-cc-palette-row>
        <label class="toggle-switch" title="Available to customers">
          <input type="checkbox" data-pal-enabled ${p.enabled !== false ? "checked" : ""} />
          <span class="toggle-slider"></span>
        </label>
        <input type="color" data-pal-hex value="${escapeHtml(p.hex || "#f4d8dc")}" title="Pick swatch color" />
        <input type="text" class="w-sm" data-pal-short value="${escapeHtml(p.shortLabel || "")}" placeholder="Short (Blush)" />
        <input type="text" class="grow" data-pal-name value="${escapeHtml(p.name || "")}" placeholder="Display Name (Blush Rose)" />
        <button type="button" class="action-btn delete" onclick="this.closest('[data-cc-palette-row]').remove()">Remove</button>
      </div>`
    )
    .join("");
}

function renderCcSizes(sizes) {
  const wrap = document.getElementById("cc-sizes-list");
  if (!wrap) return;
  wrap.innerHTML = sizes
    .map(
      (sz) => `
      <div class="builder-row" data-cc-size-row>
        <label class="toggle-switch" title="Available to customers">
          <input type="checkbox" data-sz-enabled ${sz.enabled !== false ? "checked" : ""} />
          <span class="toggle-slider"></span>
        </label>
        <input type="text" class="w-md" data-sz-name value="${escapeHtml(sz.name || "")}" placeholder='e.g. 6" Classic' />
        <input type="text" class="grow" data-sz-serves value="${escapeHtml(sz.serves || "")}" placeholder="e.g. 8–10 guests" />
        <select data-sz-tiers title="Visual tiers">
          <option value="1" ${Number(sz.tiers) === 1 ? "selected" : ""}>1 Tier</option>
          <option value="2" ${Number(sz.tiers) === 2 ? "selected" : ""}>2 Tiers</option>
          <option value="3" ${Number(sz.tiers) === 3 ? "selected" : ""}>3 Tiers</option>
        </select>
        <div class="price-input-wrap" title="Cake Price (USD)">
          <span class="price-prefix">$</span>
          <input type="number" data-sz-price min="1" step="1" value="${Number(sz.price) || 78}" placeholder="Price" aria-label="Price in USD" />
        </div>
        <button type="button" class="action-btn delete" onclick="this.closest('[data-cc-size-row]').remove()">Remove</button>
      </div>`
    )
    .join("");
}

function renderCcFlavors(flavors) {
  const wrap = document.getElementById("cc-flavors-list");
  if (!wrap) return;
  wrap.innerHTML = flavors
    .map(
      (fl) => `
      <div class="builder-row" data-cc-flavor-row>
        <label class="toggle-switch" title="Available to customers">
          <input type="checkbox" data-fl-enabled ${fl.enabled !== false ? "checked" : ""} />
          <span class="toggle-slider"></span>
        </label>
        <input type="text" class="w-md" data-fl-label value="${escapeHtml(fl.label || "")}" placeholder="Menu Label" />
        <input type="text" class="grow" data-fl-value value="${escapeHtml(fl.value || "")}" placeholder="Full flavor pairing description" />
        <button type="button" class="action-btn delete" onclick="this.closest('[data-cc-flavor-row]').remove()">Remove</button>
      </div>`
    )
    .join("");
}

function collectCustomCakeForm() {
  const palettes = Array.from(document.querySelectorAll("#cc-palettes-list [data-cc-palette-row]"))
    .map((r) => ({
      enabled: Boolean(r.querySelector("[data-pal-enabled]")?.checked),
      hex: r.querySelector("[data-pal-hex]")?.value || "#f4d8dc",
      shortLabel: r.querySelector("[data-pal-short]")?.value.trim() || "Custom",
      name: r.querySelector("[data-pal-name]")?.value.trim() || "Custom Shade"
    }))
    .filter((p) => p.name);

  const sizes = Array.from(document.querySelectorAll("#cc-sizes-list [data-cc-size-row]"))
    .map((r) => ({
      enabled: Boolean(r.querySelector("[data-sz-enabled]")?.checked),
      name: r.querySelector("[data-sz-name]")?.value.trim() || "",
      serves: r.querySelector("[data-sz-serves]")?.value.trim() || "",
      tiers: parseInt(r.querySelector("[data-sz-tiers]")?.value, 10) || 1,
      price: Math.max(1, parseInt(r.querySelector("[data-sz-price]")?.value, 10) || 75)
    }))
    .filter((s) => s.name);

  const flavors = Array.from(document.querySelectorAll("#cc-flavors-list [data-cc-flavor-row]"))
    .map((r) => {
      const label = r.querySelector("[data-fl-label]")?.value.trim() || "";
      const val = r.querySelector("[data-fl-value]")?.value.trim() || label;
      return { enabled: Boolean(r.querySelector("[data-fl-enabled]")?.checked), label, value: val };
    })
    .filter((f) => f.label);

  return {
    enabled: Boolean(document.getElementById("cc-set-enabled")?.checked),
    leadTimeDays: Math.max(0, parseInt(document.getElementById("cc-lead-days")?.value, 10) || 0),
    allowInscription: Boolean(document.getElementById("cc-allow-inscription")?.checked),
    palettes,
    sizes,
    flavors
  };
}

/* 7c. Cake Box, Offers & Taxes */
function syncCakeBoxOfferLabels() {
  const type = document.getElementById("cb-disc-type")?.value || "buy_x_get_percent";
  const valLbl = document.getElementById("cb-disc-value-label");
  const minLbl = document.getElementById("cb-disc-min-label");
  const minInput = document.getElementById("cb-disc-min");
  if (type === "buy_x_get_percent") {
    if (valLbl) valLbl.textContent = "Discount Percentage (%)";
    if (minLbl) minLbl.textContent = "Minimum Items to Qualify (e.g. 2)";
    if (minInput) minInput.disabled = false;
  } else if (type === "percent") {
    if (valLbl) valLbl.textContent = "Discount Percentage (%)";
    if (minLbl) minLbl.textContent = "Minimum Items (1 = All Orders)";
    if (minInput) minInput.disabled = false;
  } else {
    if (valLbl) valLbl.textContent = "Flat Discount Amount ($)";
    if (minLbl) minLbl.textContent = "Minimum Order Subtotal ($)";
    if (minInput) minInput.disabled = false;
  }
}

function syncDeliveryMsgWrap() {
  const on = Boolean(document.getElementById("cb-delivery-enabled")?.checked);
  const wrap = document.getElementById("cb-delivery-msg-wrap");
  if (wrap) wrap.hidden = !on;
}

function populateCakeBoxForm(cb) {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
  const delEn = document.getElementById("cb-delivery-enabled");
  if (delEn) delEn.checked = cb.homeDeliveryEnabled !== false;
  setVal("cb-delivery-message", cb.homeDeliveryMessage || AdminApi.DEFAULT_SETTINGS.cakeBox.homeDeliveryMessage);
  syncDeliveryMsgWrap();

  const cEn = document.getElementById("cb-comp-enabled");
  if (cEn) cEn.checked = Boolean(cb.complimentaryEnabled);
  setVal("cb-comp-text", cb.complimentaryText);
  const dEn = document.getElementById("cb-disc-enabled");
  if (dEn) dEn.checked = Boolean(cb.discountEnabled);
  setVal("cb-disc-type", cb.discountType || "buy_x_get_percent");
  setVal("cb-disc-label", cb.discountLabel || "Buy 2+ Get 20% Off");
  setVal("cb-disc-value", cb.discountValue ?? 20);
  setVal("cb-disc-min", cb.minItems ?? 2);
  setVal("cb-tax-percent", cb.taxPercent ?? 0);
  setVal("cb-subtitle", cb.subtitle || "Takeaway pickup & chilled delivery");
  syncCakeBoxOfferLabels();
}

function collectCakeBoxForm() {
  return {
    homeDeliveryEnabled: Boolean(document.getElementById("cb-delivery-enabled")?.checked),
    homeDeliveryMessage: document.getElementById("cb-delivery-message")?.value.trim() || AdminApi.DEFAULT_SETTINGS.cakeBox.homeDeliveryMessage,
    complimentaryEnabled: Boolean(document.getElementById("cb-comp-enabled")?.checked),
    complimentaryText: document.getElementById("cb-comp-text")?.value.trim() || "",
    discountEnabled: Boolean(document.getElementById("cb-disc-enabled")?.checked),
    discountType: document.getElementById("cb-disc-type")?.value || "buy_x_get_percent",
    discountLabel: document.getElementById("cb-disc-label")?.value.trim() || "Special Offer",
    discountValue: Math.max(0, parseFloat(document.getElementById("cb-disc-value")?.value) || 0),
    minItems: Math.max(0, parseFloat(document.getElementById("cb-disc-min")?.value) || 0),
    taxPercent: Math.max(0, parseFloat(document.getElementById("cb-tax-percent")?.value) || 0),
    subtitle: document.getElementById("cb-subtitle")?.value.trim() || "Takeaway pickup & chilled delivery"
  };
}

/* 7d. FAQs Editor */
function buildFaqCardHtml(idx, q = "", a = "") {
  return `
    <div class="faq-card faq-tint-${idx % 5}" data-faq-row>
      <div class="faq-card-head">
        <span class="faq-num-pill">✦ FAQ #${idx + 1}</span>
        <button type="button" class="action-btn delete" onclick="removeFaqRow(this)">Remove</button>
      </div>
      <div class="faq-field-group">
        <label class="faq-field-label">Question</label>
        <input type="text" data-faq-q value="${escapeHtml(q)}" placeholder="e.g., Do you offer Gluten-Free or Vegan cakes?" />
      </div>
      <div class="faq-field-group">
        <label class="faq-field-label">Answer</label>
        <textarea rows="3" data-faq-a placeholder="Write a helpful, clear answer for your customers...">${escapeHtml(a)}</textarea>
      </div>
    </div>`;
}

window.removeFaqRow = function removeFaqRow(btn) {
  btn.closest("[data-faq-row]")?.remove();
  document.querySelectorAll("#faqs-editor-list [data-faq-row]").forEach((card, i) => {
    card.className = `faq-card faq-tint-${i % 5}`;
    const pill = card.querySelector(".faq-num-pill");
    if (pill) pill.textContent = `✦ FAQ #${i + 1}`;
  });
};

function renderFaqsEditor(faqs) {
  const wrap = document.getElementById("faqs-editor-list");
  if (!wrap) return;
  wrap.innerHTML = (faqs || [])
    .map((f, idx) => buildFaqCardHtml(idx, f.question || "", f.answer || ""))
    .join("");
}

function collectFaqsEditor() {
  return Array.from(document.querySelectorAll("#faqs-editor-list [data-faq-row]"))
    .map((r) => ({
      question: r.querySelector("[data-faq-q]")?.value.trim() || "",
      answer: r.querySelector("[data-faq-a]")?.value.trim() || ""
    }))
    .filter((f) => f.question && f.answer);
}

/* 7e. Social Media Editor */
function renderSocialsEditor(socials) {
  const wrap = document.getElementById("socials-editor-list");
  if (!wrap) return;
  const list = Array.isArray(socials) && socials.length ? socials : AdminApi.DEFAULT_SETTINGS.socials;
  const placeholders = {
    instagram: "username or https://instagram.com/username",
    facebook: "pagename or https://facebook.com/pagename",
    tiktok: "username or https://tiktok.com/@username",
    snapchat: "username or https://snapchat.com/add/username",
    x: "username or https://x.com/username"
  };
  wrap.innerHTML = list
    .map(
      (soc) => `
      <div class="builder-row" data-social-row data-social-id="${escapeHtml(soc.id || "")}" data-social-builtin="${soc.builtIn ? "true" : "false"}">
        <label class="toggle-switch" title="Show in storefront footer">
          <input type="checkbox" data-soc-enabled ${soc.enabled ? "checked" : ""} />
          <span class="toggle-slider"></span>
        </label>
        <span class="social-platform-badge" data-soc-name>${escapeHtml(soc.name || soc.id)}</span>
        <input type="text" class="grow" data-soc-handle value="${escapeHtml(soc.handle || soc.url || "")}" placeholder="${escapeHtml(placeholders[soc.id] || "https://...")}" />
        ${soc.builtIn ? "" : '<button type="button" class="action-btn delete" onclick="this.closest(\'[data-social-row]\').remove()">Remove</button>'}
      </div>`
    )
    .join("");
}

function collectSocialsEditor() {
  return Array.from(document.querySelectorAll("#socials-editor-list [data-social-row]")).map((r) => ({
    id: r.dataset.socialId || "custom",
    name: r.querySelector("[data-soc-name]")?.textContent.trim() || "Social",
    handle: r.querySelector("[data-soc-handle]")?.value.trim() || "",
    enabled: Boolean(r.querySelector("[data-soc-enabled]")?.checked),
    builtIn: r.dataset.socialBuiltin === "true"
  }));
}

/* ── 6. Customer Reviews ── */
function renderReviews() {
  const listEl = document.getElementById("reviews-list");
  if (!listEl) return;
  if (!_reviews.length) {
    listEl.innerHTML = '<div style="padding:28px;text-align:center;color:var(--ink-400)">No customer reviews yet.</div>';
    return;
  }
  listEl.innerHTML = _reviews
    .map(
      (r) => `
      <div class="review-row-card">
        <div class="review-row-top">
          <div>
            <strong>${escapeHtml(r.author)}</strong>
            <span style="color:var(--ink-400);font-size:12.5px"> · ${escapeHtml(r.occasion)}</span>
            <span style="color:#d7965d;margin-left:6px">${"★".repeat(r.rating || 5)}</span>
          </div>
          <div>
            ${r.approved ? '<span class="badge completed">Published</span>' : '<span class="badge pending">Pending Approval</span>'}
          </div>
        </div>
        <p style="font-size:13.5px;color:var(--ink-700)">“${escapeHtml(r.quote)}”</p>
        <div>
          ${
            r.approved
              ? `<button type="button" class="action-btn reopen" onclick="setReviewApproval(${r.id}, false)">Hide</button>`
              : `<button type="button" class="action-btn confirm" onclick="setReviewApproval(${r.id}, true)">✓ Approve &amp; Publish</button>`
          }
          <button type="button" class="action-btn delete" onclick="removeReview(${r.id})">Delete</button>
        </div>
      </div>`
    )
    .join("");
}

async function setReviewApproval(id, approved) {
  await AdminApi.toggleReviewApproval(id, approved);
  await refreshAll();
  showToast(approved ? "Review published on storefront." : "Review hidden from storefront.");
}

async function removeReview(id) {
  if (!confirm("Delete this review?")) return;
  await AdminApi.deleteReview(id);
  await refreshAll();
  showToast("Review deleted.");
}

/* ── Boot Dashboard ── */
function initDashboard() {
  const shell = document.getElementById("admin-shell");
  if (!shell) return;

  if (!getToken()) {
    goToLogin();
    return;
  }

  // Mode indicator pill
  const modePill = document.querySelector(".mode-pill");
  if (modePill && typeof API_MODE !== "undefined") {
    modePill.textContent = "Live Demo Mode";
  }
  const sfLink = document.getElementById("view-storefront-link");
  if (sfLink && AdminApi.DEMO_STOREFRONT_URL) {
    sfLink.href = AdminApi.DEMO_STOREFRONT_URL;
  }

  // Seasonal cake toggle & Stock "Not Decided" toggle inside Add/Edit Menu Item modal
  document.getElementById("edit-item-seasonal")?.addEventListener("change", syncSeasonalOptionsBox);
  document.getElementById("edit-item-stock-not-decided")?.addEventListener("change", syncStockNotDecidedInput);

  // Inline "+ New Category" inside Add/Edit Menu Item modal
  document.getElementById("toggle-inline-cat-btn")?.addEventListener("click", () => {
    const row = document.getElementById("inline-new-cat-row");
    const input = document.getElementById("inline-new-cat-input");
    if (!row) return;
    row.hidden = !row.hidden;
    if (!row.hidden && input) input.focus();
  });

  document.getElementById("inline-new-cat-save")?.addEventListener("click", async () => {
    const input = document.getElementById("inline-new-cat-input");
    const btn = document.getElementById("inline-new-cat-save");
    const label = input?.value.trim();
    if (!label) return;
    if (btn) btn.disabled = true;
    try {
      const created = await AdminApi.addCategory(label);
      _categories.push(created);
      renderMenuCategoryControls(created.slug);
      renderCategoriesManageList();
      input.value = "";
      const row = document.getElementById("inline-new-cat-row");
      if (row) row.hidden = true;
      showToast(`Category "${created.label}" created ✿`);
    } catch (err) {
      showToast(err.message || "Could not create category.");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // Manage Categories modal: Add Category form
  document.getElementById("add-category-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("new-category-name");
    const btn = document.getElementById("add-category-btn");
    const label = input?.value.trim();
    if (!label) return;
    if (btn) btn.disabled = true;
    try {
      const created = await AdminApi.addCategory(label);
      input.value = "";
      await refreshAll();
      showToast(`Category "${created.label}" added to menu & storefront ✿`);
    } catch (err) {
      showToast(err.message || "Could not add category.");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // Direct photo upload inside Menu Item modal (matches Secure-Vista's product upload model)
  document.getElementById("cloudinary-file-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (typeof uploadImageToCloudinary !== "function") {
      showToast("Photo upload is unavailable right now.");
      return;
    }

    const saveBtn = document.getElementById("menu-save-btn");
    const prevUrl = document.getElementById("edit-item-image").value;
    const localPreviewUrl = URL.createObjectURL(file);

    // Show instant local preview and lock Save until Cloudinary returns the permanent URL
    updateEditImagePreview(localPreviewUrl);
    setText("cloudinary-upload-status", "Uploading photo…");
    if (saveBtn) saveBtn.disabled = true;

    try {
      const secureUrl = await uploadImageToCloudinary(file);
      document.getElementById("edit-item-image").value = secureUrl;
      updateEditImagePreview(secureUrl);
      document.querySelectorAll("#image-picker-grid .img-pick-btn").forEach((b) => b.classList.remove("selected"));
      setText("cloudinary-upload-status", "✓ Photo uploaded");
      showToast("Photo uploaded ✿");
    } catch (err) {
      updateEditImagePreview(prevUrl);
      setText("cloudinary-upload-status", "Upload failed — please try again");
      showToast(err.message || "Photo upload failed — please try again.");
    } finally {
      URL.revokeObjectURL(localPreviewUrl);
      if (saveBtn) saveBtn.disabled = false;
      e.target.value = "";
    }
  });

  // Date display in topbar
  const dateEl = document.getElementById("admin-date");
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  // Sidebar navigation
  document.querySelectorAll(".admin-nav a[data-panel]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showPanel(a.dataset.panel);
    });
  });

  // Sidebar toggle (desktop collapse + mobile slide-over)
  const sidebar = document.getElementById("admin-sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  document.getElementById("sidebar-toggle")?.addEventListener("click", () => {
    if (window.innerWidth <= 900) {
      const open = !sidebar.classList.contains("mobile-open");
      sidebar.classList.toggle("mobile-open", open);
      backdrop.classList.toggle("open", open);
    } else {
      shell.classList.toggle("sidebar-collapsed");
    }
  });
  backdrop?.addEventListener("click", closeMobileSidebar);

  // Sign out
  document.getElementById("logout-btn")?.addEventListener("click", () => {
    AdminApi.logout();
    goToLogin();
  });

  // Order filters & search
  document.querySelectorAll("#order-filters .filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      _activeOrderFilter = pill.dataset.orderFilter;
      document.querySelectorAll("#order-filters .filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderOrdersTable();
    });
  });

  document.getElementById("order-search")?.addEventListener("input", renderOrdersTable);
  document.getElementById("export-csv-btn")?.addEventListener("click", exportOrdersCsv);
  document.getElementById("customer-search")?.addEventListener("input", renderCustomerHistory);
  document.getElementById("export-customers-csv-btn")?.addEventListener("click", exportCustomersCsv);
  document.getElementById("inventory-search")?.addEventListener("input", renderInventoryTable);

  // Menu category filters (delegated so dynamically added/removed categories work immediately)
  document.getElementById("menu-cat-filters")?.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    _activeMenuFilter = pill.dataset.menuFilter;
    document.querySelectorAll("#menu-cat-filters .filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
    renderMenuEditor();
  });

  // Save Menu Item form
  document.getElementById("menu-item-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-item-id").value.trim();
    const category = document.getElementById("edit-item-category").value;
    const price = Math.max(1, parseInt(document.getElementById("edit-item-price").value, 10) || 10);
    const isStockNotDecided = Boolean(document.getElementById("edit-item-stock-not-decided")?.checked);
    const stock = isStockNotDecided
      ? null
      : Math.max(0, parseInt(document.getElementById("edit-item-stock").value, 10) || 0);

    const tags = [];
    if (document.getElementById("tag-gf").checked) tags.push("GF");
    if (document.getElementById("tag-nf").checked) tags.push("NF");
    if (document.getElementById("tag-v").checked) tags.push("V");

    const rawSizes = document.getElementById("edit-item-sizes").value.trim();
    const parsedSizes = rawSizes
      .split("\n")
      .map((line) => {
        const [label, p] = line.split("|").map((s) => s.trim());
        if (!label) return null;
        return { label, price: Math.max(1, parseInt(p, 10) || price) };
      })
      .filter(Boolean);

    const existing = id ? _menu.find((m) => String(m.id) === String(id)) : null;
    const isSeasonal = document.getElementById("edit-item-seasonal").checked;
    const saveBtn = document.getElementById("menu-save-btn");
    if (saveBtn) saveBtn.disabled = true;

    try {
      await AdminApi.saveMenuItem({
        id: id || undefined,
        category,
        categoryLabel: getCategoryLabelBySlug(category),
        name: document.getElementById("edit-item-name").value.trim(),
        desc: document.getElementById("edit-item-desc").value.trim(),
        price,
        stock,
        stockNotDecided: isStockNotDecided,
        available: existing ? existing.available : true,
        featuredIn4x4: document.getElementById("edit-item-featured").checked,
        seasonalCake: isSeasonal,
        seasonalType: isSeasonal ? document.getElementById("edit-item-seasonal-type").value : null,
        servings: isSeasonal ? document.getElementById("edit-item-servings").value.trim() || "Serves 8–10" : null,
        badgeText: isSeasonal ? document.getElementById("edit-item-badge").value.trim() || "Seasonal" : null,
        tags,
        image: document.getElementById("edit-item-image").value.trim(),
        sizes: parsedSizes.length ? parsedSizes : [{ label: "Standard", price }]
      });

      closeModal("menu-item-modal");
      await refreshAll();
      showToast(id ? "Menu item updated & synced to storefront ✿" : "New menu item added ✿");
    } catch (err) {
      showToast(err.message || "Could not save menu item — please try again.");
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });

  // Save Business Info form
  document.getElementById("business-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await AdminApi.saveBusinessInfo({
      promoEnabled: document.getElementById("biz-promo-enabled").checked,
      promoText: document.getElementById("biz-promo-text").value.trim(),
      aboutSubtitle: document.getElementById("biz-about").value.trim(),
      phone: document.getElementById("biz-phone").value.trim(),
      email: document.getElementById("biz-email").value.trim(),
      instagram: document.getElementById("biz-instagram").value.trim(),
      deliveryFee: parseInt(document.getElementById("biz-delivery-fee").value, 10) || 12,
      addressLine1: document.getElementById("biz-addr1").value.trim(),
      addressLine2: document.getElementById("biz-addr2").value.trim(),
      weekdayHours: document.getElementById("biz-hours-week").value.trim(),
      weekendHours: document.getElementById("biz-hours-end").value.trim(),
      closedNote: document.getElementById("biz-hours-closed").value.trim()
    });
    setText("biz-save-status", "✓ Saved & synced to storefront");
    showToast("Business details updated on storefront ✿");
    setTimeout(() => setText("biz-save-status", ""), 3500);
  });

  // Catering Controls
  document.getElementById("cat-set-enabled")?.addEventListener("change", syncCateringToggleUi);
  document.getElementById("add-catering-highlight-btn")?.addEventListener("click", () => {
    const wrap = document.getElementById("catering-highlights-list");
    if (!wrap) return;
    const div = document.createElement("div");
    div.className = "builder-row";
    div.setAttribute("data-cat-hl-row", "");
    div.innerHTML = `
      <input type="text" class="w-md" data-hl-title placeholder="Package name" />
      <input type="text" class="grow" data-hl-detail placeholder="Details & starting price" />
      <button type="button" class="action-btn delete" onclick="this.closest('[data-cat-hl-row]').remove()">Remove</button>
    `;
    wrap.appendChild(div);
  });
  document.getElementById("catering-settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const data = collectCateringForm();
      await AdminApi.saveSettingsSection("catering", data);
      _settings.catering = data;
      setText("catering-save-status", "✓ Saved & synced to storefront");
      showToast(data.enabled ? "Catering settings updated on storefront ✿" : "Catering section hidden from storefront.");
      setTimeout(() => setText("catering-save-status", ""), 3500);
    } catch (err) {
      showToast(err.message || "Could not save catering settings.");
    }
  });

  // Custom Cake Builder Controls
  document.getElementById("cc-set-enabled")?.addEventListener("change", syncCustomCakeToggleUi);
  document.getElementById("add-cc-palette-btn")?.addEventListener("click", () => {
    const wrap = document.getElementById("cc-palettes-list");
    if (!wrap) return;
    const div = document.createElement("div");
    div.className = "builder-row";
    div.setAttribute("data-cc-palette-row", "");
    div.innerHTML = `
      <label class="toggle-switch"><input type="checkbox" data-pal-enabled checked /><span class="toggle-slider"></span></label>
      <input type="color" data-pal-hex value="#f7d9c4" />
      <input type="text" class="w-sm" data-pal-short placeholder="Short" />
      <input type="text" class="grow" data-pal-name placeholder="Display Name (e.g. Peach Cream)" />
      <button type="button" class="action-btn delete" onclick="this.closest('[data-cc-palette-row]').remove()">Remove</button>
    `;
    wrap.appendChild(div);
  });
  document.getElementById("add-cc-size-btn")?.addEventListener("click", () => {
    const wrap = document.getElementById("cc-sizes-list");
    if (!wrap) return;
    const div = document.createElement("div");
    div.className = "builder-row";
    div.setAttribute("data-cc-size-row", "");
    div.innerHTML = `
      <label class="toggle-switch"><input type="checkbox" data-sz-enabled checked /><span class="toggle-slider"></span></label>
      <input type="text" class="w-md" data-sz-name placeholder='e.g. 10" Grand' />
      <input type="text" class="grow" data-sz-serves placeholder="e.g. 24–30 guests" />
      <select data-sz-tiers><option value="1">1 Tier</option><option value="2" selected>2 Tiers</option><option value="3">3 Tiers</option></select>
      <div class="price-input-wrap" title="Cake Price (USD)">
        <span class="price-prefix">$</span>
        <input type="number" data-sz-price min="1" step="1" value="155" placeholder="Price" aria-label="Price in USD" />
      </div>
      <button type="button" class="action-btn delete" onclick="this.closest('[data-cc-size-row]').remove()">Remove</button>
    `;
    wrap.appendChild(div);
  });
  document.getElementById("add-cc-flavor-btn")?.addEventListener("click", () => {
    const wrap = document.getElementById("cc-flavors-list");
    if (!wrap) return;
    const div = document.createElement("div");
    div.className = "builder-row";
    div.setAttribute("data-cc-flavor-row", "");
    div.innerHTML = `
      <label class="toggle-switch"><input type="checkbox" data-fl-enabled checked /><span class="toggle-slider"></span></label>
      <input type="text" class="w-md" data-fl-label placeholder="Flavor Label" />
      <input type="text" class="grow" data-fl-value placeholder="Full flavor pairing description" />
      <button type="button" class="action-btn delete" onclick="this.closest('[data-cc-flavor-row]').remove()">Remove</button>
    `;
    wrap.appendChild(div);
  });
  document.getElementById("custom-cake-settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const data = collectCustomCakeForm();
      await AdminApi.saveSettingsSection("customCake", data);
      _settings.customCake = data;
      setText("cc-save-status", "✓ Saved & synced to storefront");
      showToast(data.enabled ? "Custom Cake Builder options saved ✿" : "Custom Cake Builder hidden from storefront.");
      setTimeout(() => setText("cc-save-status", ""), 3500);
    } catch (err) {
      showToast(err.message || "Could not save custom cake options.");
    }
  });

  // Cake Box, Home Delivery, Offers & Tax Controls
  document.getElementById("cb-delivery-enabled")?.addEventListener("change", syncDeliveryMsgWrap);
  document.getElementById("cb-disc-type")?.addEventListener("change", syncCakeBoxOfferLabels);

  // Order Alert Sound controls + unlock WebAudio on first user interaction + 8s live order polling
  syncSoundTogglePill();
  document.addEventListener("pointerdown", () => ensureAudioContext(), { once: true });
  document.getElementById("order-sound-toggle")?.addEventListener("click", () => {
    _orderSoundEnabled = !_orderSoundEnabled;
    localStorage.setItem("cc_admin_sound", _orderSoundEnabled ? "on" : "off");
    syncSoundTogglePill();
    if (_orderSoundEnabled) {
      playBakeryOrderChime(true);
      showToast("Order bell alerts turned ON 🔔");
    } else {
      showToast("Order bell alerts muted.");
    }
  });
  document.getElementById("order-sound-test")?.addEventListener("click", () => {
    playBakeryOrderChime(true);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      const pendingCount = _orders.filter((o) => o.status !== "completed").length;
      updateBrowserTabNotification(pendingCount, false);
    }
  });
  if (_orderPollTimer) clearInterval(_orderPollTimer);
  _orderPollTimer = setInterval(pollForNewOrders, 8000);
  document.getElementById("cakebox-settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const data = collectCakeBoxForm();
      await AdminApi.saveSettingsSection("cakeBox", data);
      _settings.cakeBox = data;
      setText("cakebox-save-status", "✓ Saved & synced to storefront");
      showToast("Cake Box offers & tax settings updated ✿");
      setTimeout(() => setText("cakebox-save-status", ""), 3500);
    } catch (err) {
      showToast(err.message || "Could not save Cake Box settings.");
    }
  });

  // FAQs Editor Controls
  document.getElementById("add-faq-btn")?.addEventListener("click", () => {
    const wrap = document.getElementById("faqs-editor-list");
    if (!wrap) return;
    const idx = wrap.querySelectorAll("[data-faq-row]").length;
    wrap.insertAdjacentHTML("beforeend", buildFaqCardHtml(idx, "", ""));
    wrap.lastElementChild?.querySelector("[data-faq-q]")?.focus();
  });
  document.getElementById("save-faqs-btn")?.addEventListener("click", async () => {
    try {
      const data = collectFaqsEditor();
      await AdminApi.saveSettingsSection("faqs", data);
      _settings.faqs = data;
      setText("faqs-save-status", "✓ Saved & synced to storefront");
      showToast("FAQs updated on storefront ✿");
      setTimeout(() => setText("faqs-save-status", ""), 3500);
    } catch (err) {
      showToast(err.message || "Could not save FAQs.");
    }
  });

  // Social Media Arsenal Controls
  document.getElementById("add-custom-social-btn")?.addEventListener("click", () => {
    const nameIn = document.getElementById("custom-social-name");
    const urlIn = document.getElementById("custom-social-url");
    const name = nameIn?.value.trim();
    const url = urlIn?.value.trim();
    if (!name || !url) {
      showToast("Enter both platform name and profile link.");
      return;
    }
    const wrap = document.getElementById("socials-editor-list");
    if (!wrap) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "custom";
    const div = document.createElement("div");
    div.className = "builder-row";
    div.setAttribute("data-social-row", "");
    div.dataset.socialId = slug;
    div.dataset.socialBuiltin = "false";
    div.innerHTML = `
      <label class="toggle-switch" title="Show in storefront footer"><input type="checkbox" data-soc-enabled checked /><span class="toggle-slider"></span></label>
      <span class="social-platform-badge" data-soc-name>${escapeHtml(name)}</span>
      <input type="text" class="grow" data-soc-handle value="${escapeHtml(url)}" placeholder="https://..." />
      <button type="button" class="action-btn delete" onclick="this.closest('[data-social-row]').remove()">Remove</button>
    `;
    wrap.appendChild(div);
    nameIn.value = "";
    urlIn.value = "";
  });
  document.getElementById("save-socials-btn")?.addEventListener("click", async () => {
    try {
      const data = collectSocialsEditor();
      await AdminApi.saveSettingsSection("socials", data);
      _settings.socials = data;
      setText("socials-save-status", "✓ Saved & synced to storefront");
      showToast("Social links updated on storefront ✿");
      setTimeout(() => setText("socials-save-status", ""), 3500);
    } catch (err) {
      showToast(err.message || "Could not save social links.");
    }
  });

  // Change Password form
  document.getElementById("change-password-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cur = document.getElementById("cp-current").value;
    const next = document.getElementById("cp-new").value;
    const conf = document.getElementById("cp-confirm").value;
    if (next !== conf) {
      showToast("New passwords do not match.");
      return;
    }
    try {
      await AdminApi.changePassword(cur, next);
      e.target.reset();
      closeModal("change-password-modal");
      showToast("Owner password updated successfully.");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Close modals on backdrop click or Escape
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("open");
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay.open").forEach((m) => m.classList.remove("open"));
      closeMobileSidebar();
    }
  });

  // Auto-refresh dashboard if a customer places an order in another browser tab
  window.addEventListener("storage", (e) => {
    if (e.key && e.key.startsWith("cc_store_")) {
      refreshAll();
    }
  });

  refreshAll();
}

document.addEventListener("DOMContentLoaded", () => {
  initLoginForm();
  initDashboard();
});
