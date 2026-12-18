package com.fabrichub.config;

import com.fabrichub.storage.FileStorage;
import com.fabrichub.security.AuthInterceptor;
import org.springframework.beans.factory.annotation.Value;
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
    private final String[] origins;

    public WebConfig(FileStorage storage, AuthInterceptor auth,
                     @Value("${fabrichub.cors-origins}") String[] origins) {
        this.storage = storage;
        this.auth = auth;
        this.origins = origins;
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
                .allowedOrigins(origins)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
