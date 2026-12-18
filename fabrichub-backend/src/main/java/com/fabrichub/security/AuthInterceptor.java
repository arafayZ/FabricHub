package com.fabrichub.security;

import com.fabrichub.common.ApiException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Arrays;

/** Har /api request par token check karta hai aur @Roles ke hisaab se rok deta hai. */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    public static final String ATTR = "fabrichub.authUser";

    private final JwtService jwt;

    public AuthInterceptor(JwtService jwt) {
        this.jwt = jwt;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) return true;

        AuthUser user = null;
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                user = jwt.parse(header.substring(7));
            } catch (JwtException | IllegalArgumentException e) {
                user = null;
            }
        }
        if (user != null) request.setAttribute(ATTR, user);

        if (!(handler instanceof HandlerMethod method)) return true;

        Roles roles = method.getMethodAnnotation(Roles.class);
        if (roles == null) roles = AnnotatedElementUtils.findMergedAnnotation(method.getBeanType(), Roles.class);
        if (roles == null) return true; // public endpoint

        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in first");
        if (!Arrays.asList(roles.value()).contains(user.role())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have access to this");
        }
        return true;
    }
}
