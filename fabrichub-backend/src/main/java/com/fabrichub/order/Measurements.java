package com.fabrichub.order;

import com.fabrichub.common.ApiException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

/** Custom stitching ke liye zaroori measurements (inches). */
public final class Measurements {

    public static final List<String> WOMEN = List.of("Shirt length", "Chest", "Waist", "Hip", "Shoulder", "Sleeve length", "Trouser length");
    public static final List<String> MEN = List.of("Kameez length", "Chest", "Waist", "Shoulder", "Sleeve length", "Shalwar length");

    private Measurements() {
    }

    /** Validate karta hai aur "Chest 38 in; Waist 32 in; ..." text banata hai. */
    public static String format(String gender, Map<String, Double> values) {
        if (values == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter your custom measurements");
        }
        List<String> keys = "men".equals(gender) ? MEN : WOMEN;
        StringBuilder sb = new StringBuilder();
        for (String key : keys) {
            Double v = values.get(key);
            if (v == null || v < 1 || v > 120) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a valid " + key.toLowerCase() + " (in inches)");
            }
            if (sb.length() > 0) sb.append("; ");
            double d = v;
            sb.append(key).append(' ').append(d == Math.rint(d) ? String.valueOf((long) d) : String.valueOf(d)).append(" in");
        }
        return sb.toString();
    }
}
