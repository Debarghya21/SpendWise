package com.spendwise.controller;

import com.spendwise.dto.CreatePurchaseOrderRequest;
import com.spendwise.dto.DecisionRequest;
import com.spendwise.dto.PurchaseOrderResponse;
import com.spendwise.security.RequiresRole;
import com.spendwise.security.UserRole;
import com.spendwise.service.PurchaseOrderService;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {

    private final PurchaseOrderService service;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    public PurchaseOrderController(PurchaseOrderService service, CircuitBreakerRegistry circuitBreakerRegistry) {
        this.service = service;
        this.circuitBreakerRegistry = circuitBreakerRegistry;
    }

    @PostMapping
    @RequiresRole({UserRole.DEPARTMENT_MANAGER, UserRole.PROCUREMENT_MANAGER})
    public ResponseEntity<PurchaseOrderResponse> create(@Valid @RequestBody CreatePurchaseOrderRequest request) {
        PurchaseOrderResponse response = service.create(request);
        HttpStatus status = "PENDING_BUDGET_REVIEW".equals(response.status()) ? HttpStatus.ACCEPTED : HttpStatus.CREATED;
        return ResponseEntity.status(status).body(response);
    }

    @GetMapping
    @RequiresRole({UserRole.DEPARTMENT_MANAGER, UserRole.PROCUREMENT_MANAGER, UserRole.FINANCE})
    public List<PurchaseOrderResponse> list(@RequestParam(required = false) String status,
                                            @RequestParam(required = false) String department) {
        return service.list(status, department);
    }

    @GetMapping("/{id}")
    @RequiresRole({UserRole.DEPARTMENT_MANAGER, UserRole.PROCUREMENT_MANAGER, UserRole.FINANCE})
    public PurchaseOrderResponse get(@PathVariable String id) {
        return service.get(id);
    }

    @GetMapping("/{id}/history")
    @RequiresRole({UserRole.DEPARTMENT_MANAGER, UserRole.PROCUREMENT_MANAGER, UserRole.FINANCE})
    public Map<String, Object> history(@PathVariable String id) {
        return service.history(id);
    }

    @PostMapping("/{id}/submit")
    @RequiresRole({UserRole.DEPARTMENT_MANAGER, UserRole.PROCUREMENT_MANAGER})
    public PurchaseOrderResponse submit(@PathVariable String id) {
        return service.submit(id);
    }

    @PostMapping("/{id}/approve")
    @RequiresRole({UserRole.PROCUREMENT_MANAGER})
    public PurchaseOrderResponse approve(@PathVariable String id, @RequestBody(required = false) DecisionRequest body) {
        return service.approve(id, body);
    }

    @PostMapping("/{id}/reject")
    @RequiresRole({UserRole.PROCUREMENT_MANAGER})
    public PurchaseOrderResponse reject(@PathVariable String id, @RequestBody(required = false) DecisionRequest body) {
        return service.reject(id, body);
    }

    @PostMapping("/{id}/cancel")
    @RequiresRole({UserRole.DEPARTMENT_MANAGER, UserRole.PROCUREMENT_MANAGER})
    public PurchaseOrderResponse cancel(@PathVariable String id, @RequestBody(required = false) DecisionRequest body) {
        return service.cancel(id, body);
    }

    @PostMapping("/{id}/complete")
    @RequiresRole({UserRole.PROCUREMENT_MANAGER})
    public PurchaseOrderResponse complete(@PathVariable String id) {
        return service.complete(id);
    }

    // ------------------------------------------------------------------ Observability (unrestricted)

    @GetMapping("/system/circuit-breaker")
    public Map<String, Object> circuitBreaker() {
        CircuitBreaker cb = circuitBreakerRegistry.circuitBreaker("budgetService");
        CircuitBreaker.Metrics m = cb.getMetrics();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("name", cb.getName());
        result.put("state", cb.getState().name());
        result.put("failureRate", m.getFailureRate());
        result.put("bufferedCalls", m.getNumberOfBufferedCalls());
        result.put("failedCalls", m.getNumberOfFailedCalls());
        result.put("successfulCalls", m.getNumberOfSuccessfulCalls());
        result.put("notPermittedCalls", m.getNumberOfNotPermittedCalls());
        var cfg = cb.getCircuitBreakerConfig();
        result.put("config", Map.of(
                "slidingWindowSize", cfg.getSlidingWindowSize(),
                "minimumNumberOfCalls", cfg.getMinimumNumberOfCalls(),
                "failureRateThreshold", cfg.getFailureRateThreshold(),
                "permittedCallsInHalfOpenState", cfg.getPermittedNumberOfCallsInHalfOpenState()));
        return result;
    }

    @GetMapping("/system/outbox")
    public Map<String, Object> outbox() {
        return service.outboxStatus();
    }
}
