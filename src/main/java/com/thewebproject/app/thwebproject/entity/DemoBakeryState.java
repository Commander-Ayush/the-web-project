package com.thewebproject.app.thwebproject.entity;

import jakarta.persistence.*;

/**
 * Isolated per-client persisted state for the Bakery Demo platform.
 * Uses TEXT JSON blobs so it works seamlessly on both H2 (dev) and PostgreSQL (prod)
 * without touching any existing SecureVista tables.
 */
@Entity
@Table(name = "demo_bakery_state")
public class DemoBakeryState {

    @Id
    @Column(name = "client_id")
    private Integer clientId;

    @Column(columnDefinition = "TEXT")
    private String businessJson;

    @Column(columnDefinition = "TEXT")
    private String settingsJson;

    @Column(columnDefinition = "TEXT")
    private String categoriesJson;

    @Column(columnDefinition = "TEXT")
    private String menuJson;

    @Column(columnDefinition = "TEXT")
    private String ordersJson;

    @Column(columnDefinition = "TEXT")
    private String reviewsJson;

    public Integer getClientId() { return clientId; }
    public void setClientId(Integer clientId) { this.clientId = clientId; }

    public String getBusinessJson() { return businessJson; }
    public void setBusinessJson(String businessJson) { this.businessJson = businessJson; }

    public String getSettingsJson() { return settingsJson; }
    public void setSettingsJson(String settingsJson) { this.settingsJson = settingsJson; }

    public String getCategoriesJson() { return categoriesJson; }
    public void setCategoriesJson(String categoriesJson) { this.categoriesJson = categoriesJson; }

    public String getMenuJson() { return menuJson; }
    public void setMenuJson(String menuJson) { this.menuJson = menuJson; }

    public String getOrdersJson() { return ordersJson; }
    public void setOrdersJson(String ordersJson) { this.ordersJson = ordersJson; }

    public String getReviewsJson() { return reviewsJson; }
    public void setReviewsJson(String reviewsJson) { this.reviewsJson = reviewsJson; }
}
