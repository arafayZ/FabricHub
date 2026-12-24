package com.fabrichub.config;

import com.fabrichub.storage.FileStorage;
import com.fabrichub.security.AuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final FileStorage storage;
    private final AuthInterceptor auth;

    public WebConfig(FileStorage storage, AuthInterceptor auth) {
        this.storage = storage;
        this.auth = auth;
    }

    /** data/images/ folder ki files /images/<naam> par milti hain. */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = storage.getImagesDir().toUri().toString();
        if (!location.endsWith("/")) location += "/";
        registry.addResourceHandler("/images/**")
                .addResourceLocations(location)
                .setCacheControl(CacheControl.noCache());
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(auth).addPathPatterns("/api/**");
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(
                        "http://localhost:5173",
                        "http://127.0.0.1:5173",
                        "https://fabrichub-frontend.netlify.app"
                )
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}