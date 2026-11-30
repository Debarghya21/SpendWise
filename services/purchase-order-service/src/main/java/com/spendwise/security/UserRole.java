package com.spendwise.security;

public enum UserRole {
    DEPARTMENT_MANAGER,
    PROCUREMENT_MANAGER,
    FINANCE,
    SYSTEM;

    public static UserRole fromHeader(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return UserRole.valueOf(value.trim().toUpperCase().replace('-', '_'));
        } catch (IllegalArgumentException ignored) {
            return null;
        }
    }
}
