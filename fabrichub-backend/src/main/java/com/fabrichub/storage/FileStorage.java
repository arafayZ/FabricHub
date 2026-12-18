package com.fabrichub.storage;

import com.fabrichub.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;

/** data/ folder: products.xlsx (import) aur images/ (product photos). */
@Component
public class FileStorage {

    private static final Set<String> IMAGE_TYPES = Set.of("jpg", "jpeg", "png", "webp");
    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;

    private final Path excelPath;
    private final Path imagesDir;

    public FileStorage(@Value("${fabrichub.data-dir}") String dataDir) {
        Path dir = Paths.get(dataDir).toAbsolutePath().normalize();
        this.excelPath = dir.resolve("products.xlsx");
        this.imagesDir = dir.resolve("images");
    }

    public Path getExcelPath() {
        return excelPath;
    }

    public Path getImagesDir() {
        return imagesDir;
    }

    /** Photo save karta hai aur "/images/p5.jpg?v=..." jaisa path wapas deta hai. */
    public String saveImage(int productId, MultipartFile file) {
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.') + 1) : "";
        if (!IMAGE_TYPES.contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please upload a JPG, PNG or WebP image");
        }
        if (file.isEmpty() || file.getSize() > MAX_IMAGE_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image must be smaller than 5 MB");
        }
        String name = "p" + productId + "." + ext;
        try (InputStream in = file.getInputStream()) {
            Files.createDirectories(imagesDir);
            Files.copy(in, imagesDir.resolve(name), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save the image");
        }
        return "/images/" + name + "?v=" + System.currentTimeMillis();
    }
}
