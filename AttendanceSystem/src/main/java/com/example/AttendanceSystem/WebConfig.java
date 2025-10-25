package com.example.AttendanceSystem;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // ✅ applies to all endpoints
                .allowedOrigins("*") // ✅ allows access from all domains (frontend)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // ✅ full REST support
                .allowedHeaders("*"); // ✅ allows all headers
    }
}
