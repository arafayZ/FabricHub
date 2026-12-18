package com.fabrichub.product;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;

/** Excel ke rows ko database mein daalta hai (naye banata hai, purane update karta hai). */
@Service
public class ProductImportService {

    public record Result(int created, int updated) {
    }

    private final ProductExcelService excel;
    private final ProductRepository products;

    public ProductImportService(ProductExcelService excel, ProductRepository products) {
        this.excel = excel;
        this.products = products;
    }

    /**
     * Naya product: Excel ka stock use hota hai.
     * Maujooda product: stock NAHI badalta (taake bikri ke baad stock reset na ho); baqi sab fields Excel se update.
     */
    @Transactional
    public Result importFromExcel() throws IOException {
        List<Product> rows = excel.read();
        int created = 0, updated = 0;
        for (Product row : rows) {
            Product existing = products.findById(row.getId()).orElse(null);
            if (existing == null) {
                products.save(row);
                created++;
            } else {
                existing.setName(row.getName());
                existing.setGender(row.getGender());
                existing.setFabric(row.getFabric());
                existing.setColor(row.getColor());
                existing.setBrand(row.getBrand());
                existing.setDescription(row.getDescription());
                existing.setPrice(row.getPrice());
                existing.setCostPrice(row.getCostPrice());
                existing.setStitchable(row.isStitchable());
                existing.setStitchingCharge(row.getStitchingCharge());
                existing.setStitchingCost(row.getStitchingCost());
                existing.setTag(row.getTag());
                if (row.getImage() != null) existing.setImage(row.getImage());
                existing.setActive(row.isActive());
                products.save(existing);
                updated++;
            }
        }
        return new Result(created, updated);
    }
}
