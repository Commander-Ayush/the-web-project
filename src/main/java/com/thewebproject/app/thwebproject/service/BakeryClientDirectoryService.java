package com.thewebproject.app.thwebproject.service;

import com.thewebproject.app.thwebproject.model.Client;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * Loads the bakery demo client roster from bakery_client_sheet.csv
 * (resources/bakery_client_sheet.csv) once at startup and serves lookups by numeric id.
 *
 * Columns: id,businessName,tagline,phone,email,address
 */
@Service
public class BakeryClientDirectoryService {

    private final Map<Integer, Client> clientsById = new LinkedHashMap<>();

    @PostConstruct
    public void loadClients() {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(
                        new ClassPathResource("bakery_client_sheet.csv").getInputStream(),
                        StandardCharsets.UTF_8))) {

            String line = reader.readLine(); // skip header
            while ((line = reader.readLine()) != null) {
                if (line.isBlank()) continue;
                String[] fields = parseCsvLine(line);
                if (fields.length < 6) continue;

                Client client = new Client(
                        Integer.parseInt(fields[0].trim()),
                        fields[1].trim(),
                        fields[2].trim(),
                        fields[3].trim(),
                        fields[4].trim(),
                        fields[5].trim()
                );
                clientsById.put(client.getId(), client);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load bakery_client_sheet.csv", e);
        }
    }

    public Optional<Client> findById(int id) {
        return Optional.ofNullable(clientsById.get(id));
    }

    public Client resolveOrDefault(int id) {
        if (id == 0) return defaultClient();
        return findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "No bakery demo client found for id " + id));
    }

    public Client defaultClient() {
        return new Client(
                0,
                "Crème & Crumb",
                "Handcrafted Daily. Baked with Love.",
                "(212) 555-0194",
                "hello@cremeandcrumb.com",
                "214 Blossom Lane, Suite B, New York, NY 10012"
        );
    }

    public Collection<Client> getAllClients() {
        return Collections.unmodifiableCollection(clientsById.values());
    }

    private String[] parseCsvLine(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == ',' && !inQuotes) {
                fields.add(current.toString());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        fields.add(current.toString());
        return fields.toArray(new String[0]);
    }
}
