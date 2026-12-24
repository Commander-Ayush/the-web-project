package com.thewebproject.app.thwebproject;

import com.thewebproject.app.thwebproject.service.BakeryClientDirectoryService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:bakerydemotest;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect"
})
class BakeryDemoIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private BakeryClientDirectoryService bakeryDirectory;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void loadsAllBakeryClientsFromCsv() {
        assertThat(bakeryDirectory.getAllClients()).hasSize(346);
        assertThat(bakeryDirectory.findById(700001)).isPresent();
        assertThat(bakeryDirectory.findById(700001).get().getBusinessName()).isEqualTo("United Bread & Pastry");
    }

    @Test
    void rendersPersonalizedBakeryDemoAndPreservesSecurityDemo() throws Exception {
        mvc.perform(get("/demo-cake-site/700001"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("United Bread &amp; Pastry")))
                .andExpect(content().string(containsString("+1 323-661-0037")))
                .andExpect(content().string(containsString("hello@unitedbreadpastry.com")))
                .andExpect(content().string(containsString("/demo-cake-site/admin/700001")));

        mvc.perform(get("/demo-cake-site"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Crème &amp; Crumb")));

        mvc.perform(get("/demo-cake-site/999999"))
                .andExpect(status().isNotFound());

        mvc.perform(get("/demo-cake-site/admin/700001"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/cake-admin/dashboard.html"));

        // Ensure existing SecureVista demo still works untouched
        mvc.perform(get("/demo-security-site/623664"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Drive Safe Inc.")));
    }

    @Test
    void isolatesOrdersAndReviewModerationPerBakeryClient() throws Exception {
        // Bootstrap seeds client 700001 with its CSV business details
        mvc.perform(get("/api/demo-cake/700001/bootstrap"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.business.businessName").value("United Bread & Pastry"))
                .andExpect(jsonPath("$.menu.length()").value(16))
                .andExpect(jsonPath("$.categories.length()").value(5));

        // Submit takeaway order for client 700001
        mvc.perform(post("/api/demo-cake/700001/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"Takeaway\",\"customerName\":\"Aria Stone\",\"phone\":\"323-555-8899\",\"total\":78,\"items\":[{\"name\":\"Strawberry Rose Champagne\",\"sizeLabel\":\"6\\\" Whole Cake\",\"qty\":1,\"price\":68}]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerName").value("Aria Stone"));

        // Appears in 700001 admin orders, NOT in 700002 admin orders
        mvc.perform(get("/api/demo-cake/700001/admin/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].customerName").value("Aria Stone"));

        mvc.perform(get("/api/demo-cake/700002/admin/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].customerName", not(hasItem("Aria Stone"))));

        // Review moderation flow
        String revJson = mvc.perform(post("/api/demo-cake/700001/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reviewerName\":\"Liam K.\",\"reviewerCity\":\"Birthday\",\"stars\":5,\"text\":\"Best pastel cake in LA!\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        JsonNode created = mapper.readTree(revJson);
        int revId = created.get("id").asInt();

        // Not public before approval
        mvc.perform(get("/api/demo-cake/700001/reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].reviewerName", not(hasItem("Liam K."))));

        // Approve and confirm it now appears publicly
        mvc.perform(patch("/api/demo-cake/700001/admin/reviews/" + revId + "/approval")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}"))
                .andExpect(status().isOk());

        mvc.perform(get("/api/demo-cake/700001/reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].reviewerName", hasItem("Liam K.")));
    }
}
