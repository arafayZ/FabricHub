package com.fabrichub.product;

import com.fabrichub.storage.FileStorage;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriUtils;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** data/products.xlsx se products padhta hai (bulk import ke liye). Database mein save nahi karta. */
@Service
public class ProductExcelService {

    private static final Logger log = LoggerFactory.getLogger(ProductExcelService.class);

    private final FileStorage storage;
    private final DataFormatter formatter = new DataFormatter();

    public ProductExcelService(FileStorage storage) {
        this.storage = storage;
    }

    public List<Product> read() throws IOException {
        if (!Files.exists(storage.getExcelPath())) {
            log.warn("products.xlsx nahi mila: {}", storage.getExcelPath());
            return List.of();
        }
        try (InputStream in = Files.newInputStream(storage.getExcelPath()); Workbook wb = new XSSFWorkbook(in)) {
            Sheet sheet = wb.getSheet("Products");
            if (sheet == null) sheet = wb.getSheetAt(0);
            Row header = sheet.getRow(sheet.getFirstRowNum());
            if (header == null) return List.of();

            Map<String, Integer> col = new HashMap<>();
            for (Cell c : header) col.put(text(c).toLowerCase(Locale.ROOT), c.getColumnIndex());

            List<Product> out = new ArrayList<>();
            Set<Integer> seen = new HashSet<>();
            for (int r = sheet.getFirstRowNum() + 1; r <= sheet.getLastRowNum(); r++) {
                Row row = sheet.getRow(r);
                if (row == null) continue;
                String name = get(row, col, "name");
                if (name.isBlank()) continue;

                int id;
                try {
                    id = (int) Math.round(Double.parseDouble(get(row, col, "id")));
                } catch (NumberFormatException e) {
                    log.warn("Row {} skip: id sahi nahi ({})", r + 1, name);
                    continue;
                }
                if (!seen.add(id)) {
                    log.warn("Row {} skip: id {} dobara aya ({})", r + 1, id, name);
                    continue;
                }

                Product p = new Product();
                p.setId(id);
                p.setName(name);
                p.setGender("men".equals(get(row, col, "gender").toLowerCase(Locale.ROOT)) ? "men" : "women");
                p.setFabric(get(row, col, "fabric"));
                p.setColor(get(row, col, "color"));
                p.setBrand(get(row, col, "brand"));
                p.setDescription(get(row, col, "description"));
                p.setPrice(number(get(row, col, "price")));
                p.setCostPrice(number(get(row, col, "cost")));
                p.setStock((int) number(get(row, col, "stock")));
                p.setStitchable(yes(get(row, col, "stitchable")));
                p.setStitchingCharge(p.isStitchable() ? number(get(row, col, "stitching_charge")) : 0);
                p.setStitchingCost(p.isStitchable() ? number(get(row, col, "stitching_cost")) : 0);
                String tag = get(row, col, "tag");
                p.setTag(tag.isBlank() ? "New arrival" : tag);
                p.setImage(imageUrl(get(row, col, "image"), name));
                String active = get(row, col, "active");
                p.setActive(active.isBlank() || yes(active));
                out.add(p);
            }
            return out;
        }
    }

    /** "image" column: file ka naam (images/ folder mein) ya poora http(s) link. */
    private String imageUrl(String value, String productName) {
        if (value.isBlank()) return null;
        if (value.startsWith("http://") || value.startsWith("https://")) return value;
        if (!Files.exists(storage.getImagesDir().resolve(value))) {
            log.warn("Image nahi mili '{}' (product: {})", value, productName);
            return null;
        }
        return "/images/" + UriUtils.encodePathSegment(value, StandardCharsets.UTF_8);
    }

    private boolean yes(String v) {
        String s = v.trim().toLowerCase(Locale.ROOT);
        return s.equals("yes") || s.equals("y") || s.equals("true") || s.equals("1");
    }

    private long number(String raw) {
        String digits = raw.replaceAll("[^0-9.]", "");
        if (digits.isEmpty()) return 0;
        try {
            return Math.round(Double.parseDouble(digits));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private String get(Row row, Map<String, Integer> col, String name) {
        Integer idx = col.get(name);
        if (idx == null) return "";
        Cell cell = row.getCell(idx);
        return cell == null ? "" : text(cell);
    }

    private String text(Cell cell) {
        return formatter.formatCellValue(cell).trim();
    }
}
