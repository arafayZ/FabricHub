package com.fabrichub.security;

import com.fabrichub.common.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;

public final class CurrentUser {
    private CurrentUser() {
    }

    public static AuthUser get(HttpServletRequest request) {
        Object o = request.getAttribute(AuthInterceptor.ATTR);
        if (o instanceof AuthUser user) return user;
        throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in first");
    }
}
