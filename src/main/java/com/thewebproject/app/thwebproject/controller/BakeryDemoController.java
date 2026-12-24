package com.thewebproject.app.thwebproject.controller;

import com.thewebproject.app.thwebproject.model.Client;
import com.thewebproject.app.thwebproject.service.BakeryClientDirectoryService;
import com.thewebproject.app.thwebproject.service.DemoBakeryStateService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Serves personalized Thymeleaf demo pages and per-client Admin Console routes
 * for the Bakery / Cake Shop demo platform (backed by bakery_client_sheet.csv).
 *
 * URLs:
 *   /demo-cake-site              -> Default Crème & Crumb preview (clientId = 0)
 *   /demo-cake-site/{id}         -> Personalized client storefront from bakery_client_sheet.csv
 *   /demo-cake-site/admin/{id}   -> Personalized client admin console (no login required in demo mode)
 */
@Controller
public class BakeryDemoController {

    private final BakeryClientDirectoryService bakeryDirectory;

    public BakeryDemoController(BakeryClientDirectoryService bakeryDirectory) {
        this.bakeryDirectory = bakeryDirectory;
    }

    @GetMapping("/demo-cake-site")
    public String demoCakeSiteDefault(Model model) {
        populateModel(model, bakeryDirectory.defaultClient());
        return "cake-demosite";
    }

    @GetMapping("/demo-cake-site/{id}")
    public String demoCakeSiteForClient(@PathVariable int id, Model model) {
        Client client = bakeryDirectory.resolveOrDefault(id);
        populateModel(model, client);
        return "cake-demosite";
    }

    @GetMapping("/demo-cake-site/admin")
    public String demoCakeAdminDefault() {
        return "forward:/cake-admin/dashboard.html";
    }

    @GetMapping({
            "/demo-cake-site/admin/{id}",
            "/demo-cake-site/admin/{id}/dashboard.html"
    })
    public String demoCakeAdmin(@PathVariable int id) {
        bakeryDirectory.resolveOrDefault(id);
        return "forward:/cake-admin/dashboard.html";
    }

    @GetMapping("/demo-cake-site/admin/{id}/login.html")
    public String demoCakeAdminLoginRedirect(@PathVariable int id) {
        bakeryDirectory.resolveOrDefault(id);
        return "redirect:/demo-cake-site/admin/" + id;
    }

    private void populateModel(Model model, Client client) {
        String[] addr = DemoBakeryStateService.splitAddress(client.getAddress());
        String handle = DemoBakeryStateService.makeHandle(client.getBusinessName());
        String telHref = "tel:" + (client.getPhone() == null ? "" : client.getPhone().replaceAll("[^\\d+]", ""));

        model.addAttribute("client", client);
        model.addAttribute("addressLine1", addr[0]);
        model.addAttribute("addressLine2", addr[1]);
        model.addAttribute("instagramHandle", handle);
        model.addAttribute("telHref", telHref);
    }
}
