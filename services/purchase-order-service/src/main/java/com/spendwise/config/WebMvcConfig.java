package com.spendwise.config;

import com.spendwise.security.RoleInterceptor;
import com.spendwise.security.UserContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final UserContext userContext;

    public WebMvcConfig(UserContext userContext) {
        this.userContext = userContext;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RoleInterceptor(userContext));
    }
}
