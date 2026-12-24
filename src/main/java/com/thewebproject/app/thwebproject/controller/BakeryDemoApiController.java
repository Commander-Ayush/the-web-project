package com.thewebproject.app.thwebproject.controller;

import com.thewebproject.app.thwebproject.entity.DemoBakeryState;
import com.thewebproject.app.thwebproject.service.DemoBakeryStateService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

import static com.thewebproject.app.thwebproject.service.DemoBakeryStateService.*;

/**
 * Full per-client REST API powering both the Bakery Demo storefront (/demo-cake-site/{id})
 * and its live interactive Admin Console (/demo-cake-site/admin/{id}).
 */
@RestController
@RequestMapping("/api/demo-cake/{clientId}")
public class BakeryDemoApiController {

    private final DemoBakeryStateService stateService;

    public BakeryDemoApiController(DemoBakeryStateService stateService) {
        this.stateService = stateService;
    }

    /* ==================== PUBLIC STOREFRONT ENDPOINTS ==================== */

    @GetMapping("/bootstrap")
    public Map<String, Object> bootstrap(@PathVariable int clientId) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        List<Map<String, Object>> publicMenu = menu.stream()
                .filter(m -> asBool(m.get("available"), true))
                .toList();
        long seasonalCount = publicMenu.stream()
                .filter(m -> asBool(m.get("seasonalCake"), false))
                .count();
        List<Map<String, Object>> approvedReviews = stateService.readList(state.getReviewsJson()).stream()
                .filter(r -> asBool(r.get("approved"), false))
                .toList();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("business", stateService.readMap(state.getBusinessJson()));
        out.put("menu", publicMenu);
        out.put("categories", stateService.readList(state.getCategoriesJson()));
        out.put("seasonalCakeCount", seasonalCount);
        out.put("settings", stateService.readMap(state.getSettingsJson()));
        out.put("reviews", approvedReviews);
        return out;
    }

    @GetMapping("/reviews")
    public List<Map<String, Object>> publicReviews(@PathVariable int clientId) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        return stateService.readList(state.getReviewsJson()).stream()
                .filter(r -> asBool(r.get("approved"), false))
                .toList();
    }

    @PostMapping("/reviews")
    public ResponseEntity<Map<String, Object>> submitReview(
            @PathVariable int clientId,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        String name = str(body.get("reviewerName"));
        String text = str(body.get("text"));
        int stars = Math.min(5, Math.max(1, asInt(body.get("stars"), 5)));
        if (name.isBlank() || text.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name and review text are required."));
        }

        List<Map<String, Object>> reviews = stateService.readList(state.getReviewsJson());
        int id = nextNumericId(reviews, 1);
        Map<String, Object> rec = new LinkedHashMap<>();
        rec.put("id", id);
        rec.put("reviewerName", name);
        rec.put("reviewerCity", str(body.get("reviewerCity")));
        rec.put("stars", stars);
        rec.put("text", text);
        rec.put("approved", false);
        rec.put("submittedAt", nowIso());

        reviews.add(0, rec);
        state.setReviewsJson(stateService.writeJson(reviews));
        stateService.saveState(state);
        return ResponseEntity.ok(rec);
    }

    @PostMapping("/orders")
    public ResponseEntity<Map<String, Object>> submitOrder(
            @PathVariable int clientId,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> orders = stateService.readList(state.getOrdersJson());
        int nextId = nextNumericId(orders, 1005);
        String orderCode = "CC-" + nextId;

        Map<String, Object> order = new LinkedHashMap<>();
        order.put("id", nextId);
        order.put("orderCode", orderCode);
        order.put("type", nonBlank(str(body.get("type")), "Takeaway"));
        order.put("customerName", nonBlank(str(body.get("customerName")), "Storefront Guest"));
        order.put("phone", str(body.get("phone")));
        order.put("email", str(body.get("email")));
        order.put("eventDate", str(body.get("eventDate")));
        order.put("submittedAt", nowIso());
        order.put("status", "pending");
        order.put("total", Math.max(0, Math.round(asDouble(body.get("total"), 0))));
        order.put("items", body.get("items") instanceof List<?> ? body.get("items") : List.of());
        order.put("notes", str(body.get("notes")));

        orders.add(0, order);
        state.setOrdersJson(stateService.writeJson(orders));
        stateService.saveState(state);
        return ResponseEntity.ok(order);
    }

    /* ==================== ADMIN DASHBOARD & ORDERS ==================== */

    @GetMapping("/admin/dashboard")
    public Map<String, Object> dashboard(@PathVariable int clientId) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> orders = stateService.readList(state.getOrdersJson());
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        List<Map<String, Object>> reviews = stateService.readList(state.getReviewsJson());

        long completed = orders.stream().filter(o -> "completed".equals(o.get("status"))).count();
        long pending = orders.size() - completed;
        double totalRevenue = orders.stream().mapToDouble(o -> asDouble(o.get("total"), 0)).sum();
        double avgOrderValue = orders.isEmpty() ? 0 : totalRevenue / orders.size();
        double completionRate = orders.isEmpty() ? 0 : (completed * 100.0) / orders.size();

        int totalStockUnits = 0;
        int lowStockCount = 0;
        int activeMenuCount = 0;
        for (Map<String, Object> m : menu) {
            if (asBool(m.get("available"), true)) activeMenuCount++;
            if (m.get("stock") != null) {
                int st = asInt(m.get("stock"), 0);
                totalStockUnits += Math.max(0, st);
                if (st <= 3) lowStockCount++;
            }
        }

        long pendingReviewCount = reviews.stream().filter(r -> !asBool(r.get("approved"), false)).count();

        Map<String, Double> revenueByType = new LinkedHashMap<>();
        revenueByType.put("Takeaway", 0.0);
        revenueByType.put("Custom Cake", 0.0);
        revenueByType.put("Catering / B2B", 0.0);
        for (Map<String, Object> o : orders) {
            String t = nonBlank(str(o.get("type")), "Takeaway");
            if ("Cake Box".equals(t)) t = "Takeaway";
            revenueByType.merge(t, asDouble(o.get("total"), 0), Double::sum);
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("totalOrders", orders.size());
        out.put("pendingOrders", pending);
        out.put("bakingOrders", 0);
        out.put("completedOrders", completed);
        out.put("totalRevenue", Math.round(totalRevenue));
        out.put("avgOrderValue", Math.round(avgOrderValue));
        out.put("completionRate", Math.round(completionRate));
        out.put("totalStockUnits", totalStockUnits);
        out.put("lowStockCount", lowStockCount);
        out.put("activeMenuCount", activeMenuCount);
        out.put("pendingReviewCount", pendingReviewCount);
        out.put("revenueByType", revenueByType);
        out.put("recentOrders", orders.stream().limit(6).toList());
        return out;
    }

    @GetMapping("/admin/orders")
    public List<Map<String, Object>> adminOrders(@PathVariable int clientId) {
        return stateService.readList(stateService.getOrCreateState(clientId).getOrdersJson());
    }

    @PatchMapping("/admin/orders/{id}/status")
    public ResponseEntity<Map<String, Object>> updateOrderStatus(
            @PathVariable int clientId,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> orders = stateService.readList(state.getOrdersJson());
        String status = "completed".equals(str(body.get("status"))) ? "completed" : "pending";
        for (Map<String, Object> o : orders) {
            if (matchesId(o, id)) {
                o.put("status", status);
                state.setOrdersJson(stateService.writeJson(orders));
                stateService.saveState(state);
                return ResponseEntity.ok(o);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/admin/orders/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable int clientId, @PathVariable String id) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> orders = stateService.readList(state.getOrdersJson());
        boolean removed = orders.removeIf(o -> matchesId(o, id));
        if (!removed) return ResponseEntity.notFound().build();
        state.setOrdersJson(stateService.writeJson(orders));
        stateService.saveState(state);
        return ResponseEntity.noContent().build();
    }

    /* ==================== ADMIN MENU & INVENTORY ==================== */

    @GetMapping("/admin/menu")
    public List<Map<String, Object>> adminMenu(@PathVariable int clientId) {
        return stateService.readList(stateService.getOrCreateState(clientId).getMenuJson());
    }

    @PostMapping("/admin/menu")
    public Map<String, Object> createMenuItem(
            @PathVariable int clientId,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        int id = nextNumericId(menu, 1);
        Map<String, Object> item = buildMenuRecord(id, body);
        menu.add(item);
        state.setMenuJson(stateService.writeJson(menu));
        stateService.saveState(state);
        return item;
    }

    @PutMapping("/admin/menu/{id}")
    public ResponseEntity<Map<String, Object>> updateMenuItem(
            @PathVariable int clientId,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        for (int i = 0; i < menu.size(); i++) {
            if (matchesId(menu.get(i), id)) {
                int existingId = asInt(menu.get(i).get("id"), i + 1);
                Map<String, Object> updated = buildMenuRecord(existingId, body);
                menu.set(i, updated);
                state.setMenuJson(stateService.writeJson(menu));
                stateService.saveState(state);
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @PatchMapping("/admin/menu/{id}/stock")
    public ResponseEntity<Map<String, Object>> updateMenuStock(
            @PathVariable int clientId,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        boolean absolute = asBool(body.get("absolute"), false);
        boolean notDecided = asBool(body.get("notDecided"), false);
        for (Map<String, Object> m : menu) {
            if (matchesId(m, id)) {
                if (notDecided) {
                    m.put("stock", null);
                } else if (absolute) {
                    m.put("stock", Math.max(0, asInt(body.get("stock"), 0)));
                } else {
                    int current = m.get("stock") == null ? 0 : asInt(m.get("stock"), 0);
                    int delta = asInt(body.get("delta"), 0);
                    m.put("stock", Math.max(0, current + delta));
                }
                state.setMenuJson(stateService.writeJson(menu));
                stateService.saveState(state);
                return ResponseEntity.ok(m);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @PatchMapping("/admin/menu/{id}/availability")
    public ResponseEntity<Map<String, Object>> updateAvailability(
            @PathVariable int clientId,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        boolean avail = asBool(body.get("available"), true);
        for (Map<String, Object> m : menu) {
            if (matchesId(m, id)) {
                m.put("available", avail);
                state.setMenuJson(stateService.writeJson(menu));
                stateService.saveState(state);
                return ResponseEntity.ok(m);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/admin/menu/{id}")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable int clientId, @PathVariable String id) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        boolean removed = menu.removeIf(m -> matchesId(m, id));
        if (!removed) return ResponseEntity.notFound().build();
        state.setMenuJson(stateService.writeJson(menu));
        stateService.saveState(state);
        return ResponseEntity.noContent().build();
    }

    /* ==================== ADMIN CATEGORIES ==================== */

    @GetMapping("/admin/categories")
    public List<Map<String, Object>> adminCategories(@PathVariable int clientId) {
        return stateService.readList(stateService.getOrCreateState(clientId).getCategoriesJson());
    }

    @PostMapping("/admin/categories")
    public ResponseEntity<Map<String, Object>> createCategory(
            @PathVariable int clientId,
            @RequestBody Map<String, Object> body) {
        String label = str(body.get("label"));
        if (label.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Category name is required."));
        }
        String slug = label.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (slug.isBlank()) slug = "cat-" + System.currentTimeMillis();

        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> cats = stateService.readList(state.getCategoriesJson());
        for (Map<String, Object> c : cats) {
            if (slug.equalsIgnoreCase(str(c.get("slug")))) {
                return ResponseEntity.badRequest().body(Map.of("message", "Category already exists."));
            }
        }
        int id = nextNumericId(cats, 1);
        Map<String, Object> cat = new LinkedHashMap<>();
        cat.put("id", id);
        cat.put("slug", slug);
        cat.put("label", label);
        cat.put("sortOrder", cats.size() + 1);
        cats.add(cat);
        state.setCategoriesJson(stateService.writeJson(cats));
        stateService.saveState(state);
        return ResponseEntity.ok(cat);
    }

    @DeleteMapping("/admin/categories/{slug}")
    public ResponseEntity<Map<String, Object>> deleteCategory(
            @PathVariable int clientId,
            @PathVariable String slug) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> cats = stateService.readList(state.getCategoriesJson());
        if (cats.size() <= 1) {
            return ResponseEntity.badRequest().body(Map.of("message", "You must keep at least one category."));
        }
        boolean removed = cats.removeIf(c -> slug.equalsIgnoreCase(str(c.get("slug"))));
        if (!removed) return ResponseEntity.notFound().build();

        Map<String, Object> fallback = cats.get(0);
        List<Map<String, Object>> menu = stateService.readList(state.getMenuJson());
        for (Map<String, Object> m : menu) {
            if (slug.equalsIgnoreCase(str(m.get("category")))) {
                m.put("category", fallback.get("slug"));
                m.put("categoryLabel", fallback.get("label"));
            }
        }
        state.setCategoriesJson(stateService.writeJson(cats));
        state.setMenuJson(stateService.writeJson(menu));
        stateService.saveState(state);
        return ResponseEntity.ok(Map.of("removed", slug, "reassignedTo", fallback.get("slug")));
    }

    /* ==================== ADMIN BUSINESS, SETTINGS & REVIEWS ==================== */

    @GetMapping("/admin/business")
    public Map<String, Object> getBusiness(@PathVariable int clientId) {
        return stateService.readMap(stateService.getOrCreateState(clientId).getBusinessJson());
    }

    @PutMapping("/admin/business")
    public Map<String, Object> updateBusiness(
            @PathVariable int clientId,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        Map<String, Object> current = stateService.readMap(state.getBusinessJson());
        current.putAll(body);
        state.setBusinessJson(stateService.writeJson(current));
        stateService.saveState(state);
        return current;
    }

    @GetMapping("/admin/settings")
    public Map<String, Object> getSettings(@PathVariable int clientId) {
        return stateService.readMap(stateService.getOrCreateState(clientId).getSettingsJson());
    }

    @PutMapping("/admin/settings")
    public Map<String, Object> updateSettings(
            @PathVariable int clientId,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        Map<String, Object> current = stateService.readMap(state.getSettingsJson());
        for (String key : List.of("catering", "customCake", "faqs", "socials", "cakeBox")) {
            if (body.containsKey(key) && body.get(key) != null) {
                current.put(key, body.get(key));
            }
        }
        state.setSettingsJson(stateService.writeJson(current));
        stateService.saveState(state);
        return current;
    }

    @GetMapping("/admin/reviews")
    public List<Map<String, Object>> adminReviews(@PathVariable int clientId) {
        return stateService.readList(stateService.getOrCreateState(clientId).getReviewsJson());
    }

    @PatchMapping("/admin/reviews/{id}/approval")
    public ResponseEntity<Map<String, Object>> toggleReviewApproval(
            @PathVariable int clientId,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> reviews = stateService.readList(state.getReviewsJson());
        boolean approved = asBool(body.get("approved"), true);
        for (Map<String, Object> r : reviews) {
            if (matchesId(r, id)) {
                r.put("approved", approved);
                state.setReviewsJson(stateService.writeJson(reviews));
                stateService.saveState(state);
                return ResponseEntity.ok(r);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/admin/reviews/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable int clientId, @PathVariable String id) {
        DemoBakeryState state = stateService.getOrCreateState(clientId);
        List<Map<String, Object>> reviews = stateService.readList(state.getReviewsJson());
        boolean removed = reviews.removeIf(r -> matchesId(r, id));
        if (!removed) return ResponseEntity.notFound().build();
        state.setReviewsJson(stateService.writeJson(reviews));
        stateService.saveState(state);
        return ResponseEntity.noContent().build();
    }

    /* ==================== HELPERS ==================== */

    private Map<String, Object> buildMenuRecord(int id, Map<String, Object> body) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", id);
        item.put("code", nonBlank(str(body.get("code")), "item-" + id));
        item.put("category", nonBlank(str(body.get("category")), "slices"));
        item.put("categoryLabel", nonBlank(str(body.get("categoryLabel")), "Cake Slices & Petit Gâteaux"));
        item.put("name", nonBlank(str(body.get("name")), "Signature Cake"));
        item.put("desc", str(body.get("desc")));
        item.put("price", Math.max(1, asInt(body.get("price"), 10)));
        if (body.get("wholePrice") != null) item.put("wholePrice", asInt(body.get("wholePrice"), 0));
        boolean stockNotDecided = asBool(body.get("stockNotDecided"), false) || body.get("stock") == null;
        item.put("stock", stockNotDecided ? null : Math.max(0, asInt(body.get("stock"), 6)));
        item.put("available", asBool(body.get("available"), true));
        item.put("featuredIn4x4", asBool(body.get("featuredIn4x4"), true));
        boolean isSeasonal = asBool(body.get("seasonalCake"), false);
        item.put("seasonalCake", isSeasonal);
        item.put("seasonalType", isSeasonal ? nonBlank(str(body.get("seasonalType")), "floral") : null);
        item.put("servings", isSeasonal ? nonBlank(str(body.get("servings")), "Serves 8–10") : null);
        item.put("badgeText", isSeasonal ? nonBlank(str(body.get("badgeText")), "Seasonal") : null);
        item.put("tags", body.get("tags") instanceof List<?> ? body.get("tags") : List.of());
        item.put("image", nonBlank(str(body.get("image")),
                "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg"));
        item.put("sizes", body.get("sizes") instanceof List<?> ? body.get("sizes")
                : List.of(Map.of("label", "Standard", "price", item.get("price"))));
        return item;
    }

    private static boolean matchesId(Map<String, Object> record, String id) {
        if (id == null) return false;
        return id.equals(String.valueOf(record.get("id")))
                || id.equals(String.valueOf(record.get("orderCode")))
                || id.equals(String.valueOf(record.get("code")));
    }

    private static String str(Object v) {
        return v == null ? "" : String.valueOf(v).trim();
    }

    private static String nonBlank(String v, String fallback) {
        return (v == null || v.isBlank()) ? fallback : v;
    }
}
