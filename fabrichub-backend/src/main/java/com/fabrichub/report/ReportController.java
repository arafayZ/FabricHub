package com.fabrichub.report;

import com.fabrichub.order.CustomerOrder;
import com.fabrichub.order.CustomerOrderRepository;
import com.fabrichub.order.OrderLine;
import com.fabrichub.product.Product;
import com.fabrichub.product.ProductRepository;
import com.fabrichub.security.Role;
import com.fabrichub.security.Roles;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Owner dashboard: sales summary aur sales / profit reports. */
@RestController
@RequestMapping("/api/owner")
@Roles(Role.SELLER)
public class ReportController {

    private static final ZoneId ZONE = ZoneId.of("Asia/Karachi");

    public record LowStock(int id, String name, int stock) {
    }

    public record Summary(long revenue, long profit, long orders, long pendingOrders, long unitsSold,
                          long revenue30, long profit30, long products, List<LowStock> lowStock) {
    }

    public record DayRow(String date, long revenue, long profit) {
    }

    public record ProductRow(int id, String name, long units, long revenue, long profit) {
    }

    public record Report(int days, long orders, long units, long revenue, long cost, long profit,
                         double marginPercent, List<DayRow> byDay, List<ProductRow> byProduct) {
    }

    private final CustomerOrderRepository orders;
    private final ProductRepository products;
    private final int lowStock;

    public ReportController(CustomerOrderRepository orders, ProductRepository products,
                            @Value("${fabrichub.low-stock:5}") int lowStock) {
        this.orders = orders;
        this.products = products;
        this.lowStock = lowStock;
    }

    @GetMapping("/summary")
    public Summary summary() {
        List<CustomerOrder> all = orders.findAll();
        Instant since = Instant.now().minus(30, ChronoUnit.DAYS);
        long revenue = 0, profit = 0, units = 0, revenue30 = 0, profit30 = 0, pending = 0;
        for (CustomerOrder o : all) {
            long rev = revenue(o), prof = rev - cost(o);
            revenue += rev;
            profit += prof;
            units += o.getItems().stream().mapToLong(OrderLine::getQty).sum();
            if (o.getCreatedAt().isAfter(since)) {
                revenue30 += rev;
                profit30 += prof;
            }
            if (o.getStatus() < 3) pending++;
        }
        List<LowStock> low = products.findAllByOrderById().stream()
                .filter(p -> p.isActive() && p.getStock() <= lowStock)
                .map(p -> new LowStock(p.getId(), p.getName(), p.getStock()))
                .sorted(Comparator.comparingInt(LowStock::stock))
                .toList();
        return new Summary(revenue, profit, all.size(), pending, units, revenue30, profit30, products.count(), low);
    }

    /** GET /api/owner/reports?days=30 */
    @GetMapping("/reports")
    public Report report(@RequestParam(defaultValue = "30") int days) {
        int range = Math.max(1, Math.min(days, 365));
        List<CustomerOrder> list = orders.findByCreatedAtAfterOrderByCreatedAtAsc(Instant.now().minus(range, ChronoUnit.DAYS));

        Map<LocalDate, long[]> perDay = new LinkedHashMap<>();
        LocalDate today = LocalDate.now(ZONE);
        for (int i = range - 1; i >= 0; i--) perDay.put(today.minusDays(i), new long[2]);

        Map<Integer, ProductRow> perProduct = new LinkedHashMap<>();
        long units = 0, revenue = 0, cost = 0;
        for (CustomerOrder o : list) {
            long[] day = perDay.get(o.getCreatedAt().atZone(ZONE).toLocalDate());
            for (OrderLine l : o.getItems()) {
                long rev = l.getUnit() * l.getQty();
                long cst = l.getCostUnit() * l.getQty();
                units += l.getQty();
                revenue += rev;
                cost += cst;
                if (day != null) {
                    day[0] += rev;
                    day[1] += rev - cst;
                }
                ProductRow old = perProduct.get(l.getProductId());
                perProduct.put(l.getProductId(), old == null
                        ? new ProductRow(l.getProductId(), l.getName(), l.getQty(), rev, rev - cst)
                        : new ProductRow(old.id(), old.name(), old.units() + l.getQty(), old.revenue() + rev, old.profit() + rev - cst));
            }
        }
        List<DayRow> byDay = new ArrayList<>();
        perDay.forEach((d, v) -> byDay.add(new DayRow(d.toString(), v[0], v[1])));
        List<ProductRow> byProduct = perProduct.values().stream()
                .sorted(Comparator.comparingLong(ProductRow::revenue).reversed()).toList();
        long profit = revenue - cost;
        double margin = revenue == 0 ? 0 : Math.round(profit * 1000.0 / revenue) / 10.0;
        return new Report(range, list.size(), units, revenue, cost, profit, margin, byDay, byProduct);
    }

    private long revenue(CustomerOrder o) {
        return o.getItems().stream().mapToLong(l -> l.getUnit() * l.getQty()).sum();
    }

    private long cost(CustomerOrder o) {
        return o.getItems().stream().mapToLong(l -> l.getCostUnit() * l.getQty()).sum();
    }
}
