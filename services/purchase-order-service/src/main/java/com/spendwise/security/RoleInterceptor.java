package com.spendwise.security;

import com.spendwise.exception.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Set;

public class RoleInterceptor implements HandlerInterceptor {

    private final UserContext userContext;

    public RoleInterceptor(UserContext userContext) {
        this.userContext = userContext;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod method)) return true;

        userContext.setUserId(request.getHeader("X-User-Id"));
        userContext.setRole(UserRole.fromHeader(request.getHeader("X-User-Role")));

        RequiresRole annotation = method.getMethodAnnotation(RequiresRole.class);
        if (annotation == null) return true;

        UserRole role = userContext.getRole();
        if (role == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Missing or invalid X-User-Role header");
        }
        if (!Set.of(annotation.value()).contains(role)) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Role " + role + " is not permitted to perform this action");
        }
        return true;
    }
}
