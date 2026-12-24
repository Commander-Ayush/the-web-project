package com.thewebproject.app.thwebproject.service;

import com.thewebproject.app.thwebproject.entity.DemoBakeryState;
import com.thewebproject.app.thwebproject.model.Client;
import com.thewebproject.app.thwebproject.repositories.DemoBakeryStateRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.text.Normalizer;
import java.time.Instant;
import java.util.*;

@Service
public class DemoBakeryStateService {

    private final DemoBakeryStateRepository repo;
    private final BakeryClientDirectoryService directory;
    private final ObjectMapper mapper;

    private Map<String, Object> seedTemplate = Map.of();

    public DemoBakeryStateService(
            DemoBakeryStateRepository repo,
            BakeryClientDirectoryService directory,
            ObjectMapper mapper) {
        this.repo = repo;
        this.directory = directory;
        this.mapper = mapper;
    }

    @PostConstruct
    public void loadSeedTemplate() {
        try (InputStream is = new ClassPathResource("bakery-demo-seed.json").getInputStream()) {
            seedTemplate = mapper.readValue(is, new TypeReference<Map<String, Object>>() {});
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load bakery-demo-seed.json", e);
        }
    }

    @Transactional
    public DemoBakeryState getOrCreateState(int clientId) {
        Client client = directory.resolveOrDefault(clientId);
        return repo.findById(clientId).orElseGet(() -> createSeededState(client));
    }

    @Transactional
    public DemoBakeryState saveState(DemoBakeryState state) {
        return repo.save(state);
    }

    private DemoBakeryState createSeededState(Client client) {
        String handle = makeHandle(client.getBusinessName());
        String[] addrLines = splitAddress(client.getAddress());

        Map<String, Object> business = new LinkedHashMap<>();
        business.put("businessName", client.getBusinessName());
        business.put("tagline", client.getTagline());
        business.put("promoEnabled", true);
        business.put("promoText", "Seasonal & Custom Pre-Orders Now Open at " + client.getBusinessName() + " — Fresh daily studio pickup & local delivery.");
        business.put("aboutSubtitle", "At " + client.getBusinessName() + ", we believe a celebration cake should taste even better than it photographs—cloud-soft, gently sweet, and crafted from scratch.");
        business.put("phone", client.getPhone());
        business.put("email", client.getEmail());
        business.put("instagram", "@" + handle);
        business.put("addressLine1", addrLines[0]);
        business.put("addressLine2", addrLines[1]);
        business.put("weekdayHours", "Tue – Fri: 8:30 AM – 6:30 PM");
        business.put("weekendHours", "Sat – Sun: 9:00 AM – 7:00 PM");
        business.put("closedNote", "Mon: Private Event Prep");
        business.put("deliveryFee", 12);
        business.put("leadTimeHours", 48);

        // Deep-copy seed settings and inject this bakery's Instagram handle
        Map<String, Object> settings = readMap(writeJson(seedTemplate.get("settings")));
        Object socialsObj = settings.get("socials");
        if (socialsObj instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?> rawMap && "instagram".equals(rawMap.get("id"))) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> soc = (Map<String, Object>) rawMap;
                    soc.put("handle", handle);
                }
            }
        }

        DemoBakeryState state = new DemoBakeryState();
        state.setClientId(client.getId());
        state.setBusinessJson(writeJson(business));
        state.setSettingsJson(writeJson(settings));
        state.setCategoriesJson(writeJson(seedTemplate.get("categories")));
        state.setMenuJson(writeJson(seedTemplate.get("menu")));
        state.setOrdersJson(writeJson(seedTemplate.get("orders")));
        state.setReviewsJson(writeJson(seedTemplate.get("reviews")));
        return repo.save(state);
    }

    public Map<String, Object> readMap(String json) {
        if (json == null || json.isBlank()) return new LinkedHashMap<>();
        return mapper.readValue(json, new TypeReference<LinkedHashMap<String, Object>>() {});
    }

    public List<Map<String, Object>> readList(String json) {
        if (json == null || json.isBlank()) return new ArrayList<>();
        return mapper.readValue(json, new TypeReference<ArrayList<Map<String, Object>>>() {});
    }

    public String writeJson(Object obj) {
        return mapper.writeValueAsString(obj);
    }

    public static String makeHandle(String businessName) {
        if (businessName == null || businessName.isBlank()) return "bakeryatelier";
        String norm = Normalizer.normalize(businessName, Normalizer.Form.NFKD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "");
        if (norm.isEmpty()) return "bakeryatelier";
        return norm.length() > 20 ? norm.substring(0, 20) : norm;
    }

    public static String[] splitAddress(String address) {
        if (address == null || address.isBlank()) {
            return new String[]{"120 Main Street", "Local District"};
        }
        String clean = address.replaceAll(",\\s*United States$", "").trim();
        int idx = clean.indexOf(',');
        if (idx > 0 && idx < clean.length() - 1) {
            return new String[]{clean.substring(0, idx).trim(), clean.substring(idx + 1).trim()};
        }
        return new String[]{clean, ""};
    }

    public static String nextOrderCode(List<Map<String, Object>> orders) {
        int max = 1004;
        for (Map<String, Object> o : orders) {
            int n = asInt(o.get("id"), 0);
            if (n > max) max = n;
        }
        return "CC-" + (max + 1);
    }

    public static int nextNumericId(List<Map<String, Object>> items, int startAt) {
        int max = startAt - 1;
        for (Map<String, Object> it : items) {
            int n = asInt(it.get("id"), 0);
            if (n > max) max = n;
        }
        return max + 1;
    }

    public static int asInt(Object v, int fallback) {
        if (v == null) return fallback;
        if (v instanceof Number num) return num.intValue();
        try {
            return Integer.parseInt(String.valueOf(v).replaceAll("[^0-9-]", ""));
        } catch (Exception e) {
            return fallback;
        }
    }

    public static double asDouble(Object v, double fallback) {
        if (v == null) return fallback;
        if (v instanceof Number num) return num.doubleValue();
        try {
            return Double.parseDouble(String.valueOf(v));
        } catch (Exception e) {
            return fallback;
        }
    }

    public static boolean asBool(Object v, boolean fallback) {
        if (v == null) return fallback;
        if (v instanceof Boolean b) return b;
        return Boolean.parseBoolean(String.valueOf(v));
    }

    public static String nowIso() {
        return Instant.now().toString();
    }
}
