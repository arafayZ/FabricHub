package com.fabrichub.product;

import com.fabrichub.common.ApiException;
import com.fabrichub.security.Role;
import com.fabrichub.security.Roles;
import com.fabrichub.storage.FileStorage;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

/** Owner: products add / edit / remove, stock, photo, Excel import. */
@RestController
@RequestMapping("/api/owner/products")
@Roles(Role.SELLER)
public class OwnerProductController {

    public record StockRequest(@Min(value = 0, message = "Stock cannot be negative") int stock) {
    }

    private final ProductService service;
    private final ProductImportService importer;
    private final FileStorage storage;

    public OwnerProductController(ProductService service, ProductImportService importer, FileStorage storage) {
        this.service = service;
        this.importer = importer;
        this.storage = storage;
    }

    @GetMapping
    public List<OwnerProductDto> all() {
        return service.all().stream().map(OwnerProductDto::from).toList();
    }

    @PostMapping
    public OwnerProductDto create(@Valid @RequestBody ProductRequest req) {
        return OwnerProductDto.from(service.create(req));
    }

    @PutMapping("/{id}")
    public OwnerProductDto update(@PathVariable int id, @Valid @RequestBody ProductRequest req) {
        return OwnerProductDto.from(service.update(id, req));
    }

    @PatchMapping("/{id}/stock")
    public OwnerProductDto stock(@PathVariable int id, @Valid @RequestBody StockRequest req) {
        return OwnerProductDto.from(service.setStock(id, req.stock()));
    }

    @DeleteMapping("/{id}")
    public Map<String, Boolean> delete(@PathVariable int id) {
        service.delete(id);
        return Map.of("deleted", true);
    }

    /** Photo upload: multipart form, field name "file". */
    @PostMapping("/{id}/image")
    public OwnerProductDto image(@PathVariable int id, @RequestParam("file") MultipartFile file) {
        service.get(id); // 404 agar product nahi
        return OwnerProductDto.from(service.setImage(id, storage.saveImage(id, file)));
    }

    /** data/products.xlsx se import. */
    @PostMapping("/import-excel")
    public ProductImportService.Result importExcel() {
        try {
            return importer.importFromExcel();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read products.xlsx. Close it in Excel and try again.");
        }
    }
}
