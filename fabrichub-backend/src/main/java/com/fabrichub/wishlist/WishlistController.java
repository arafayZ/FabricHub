package com.fabrichub.wishlist;

import com.fabrichub.common.ApiException;
import com.fabrichub.product.ProductService;
import com.fabrichub.security.CurrentUser;
import com.fabrichub.security.Role;
import com.fabrichub.security.Roles;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@Roles(Role.CUSTOMER)
public class WishlistController {

    private final WishlistRepository wishlist;
    private final ProductService catalog;

    public WishlistController(WishlistRepository wishlist, ProductService catalog) {
        this.wishlist = wishlist;
        this.catalog = catalog;
    }

    /** Saved product ids, e.g. [1, 5, 10003]. */
    @GetMapping
    public List<Integer> mine(HttpServletRequest http) {
        return ids(CurrentUser.get(http).id());
    }

    /** Heart dabane par: add ya remove, phir nayi list. */
    @PostMapping("/{productId}/toggle")
    @Transactional
    public List<Integer> toggle(@PathVariable int productId, HttpServletRequest http) {
        long userId = CurrentUser.get(http).id();
        var existing = wishlist.findByUserIdAndProductId(userId, productId);
        if (existing.isPresent()) {
            wishlist.delete(existing.get());
        } else {
            if (!catalog.exists(productId)) throw new ApiException(HttpStatus.NOT_FOUND, "Product not found");
            wishlist.save(new WishlistItem(userId, productId));
        }
        return ids(userId);
    }

    private List<Integer> ids(long userId) {
        return wishlist.findByUserId(userId).stream().map(WishlistItem::getProductId).toList();
    }
}
