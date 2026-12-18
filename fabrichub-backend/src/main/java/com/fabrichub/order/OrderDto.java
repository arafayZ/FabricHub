package com.fabrichub.order;

import java.time.Instant;
import java.util.List;

/** Frontend ko jaisa order chahiye. */
public record OrderDto(String id, String email, String customer, String phone, String address, String city,
                       String province, String pay, String notes, long shipping, long total, int status,
                       boolean hasStitching, Instant date, List<LineDto> items) {

    public record LineDto(int id, String name, boolean stitched, String size, String measurements, int q, long unit) {
    }

    public static OrderDto from(CustomerOrder o) {
        List<LineDto> lines = o.getItems().stream()
                .map(l -> new LineDto(l.getProductId(), l.getName(), l.isStitched(), nz(l.getSize()),
                        nz(l.getMeasurements()), l.getQty(), l.getUnit()))
                .toList();
        return new OrderDto(o.getId(), o.getEmail(), o.getCustomer(), o.getPhone(), o.getAddress(), o.getCity(),
                o.getProvince(), o.getPay(), nz(o.getNotes()), o.getShipping(), o.getTotal(), o.getStatus(),
                o.isHasStitching(), o.getCreatedAt(), lines);
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
