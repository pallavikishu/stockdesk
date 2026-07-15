package com.stockdesk.service;

import com.stockdesk.dto.InventoryItemRequest;
import com.stockdesk.dto.StockAdjustmentRequest;
import com.stockdesk.exception.ApiException;
import com.stockdesk.model.Department;
import com.stockdesk.model.InventoryItem;
import com.stockdesk.repository.InventoryItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryItemRepository inventoryItemRepository;
    private final DepartmentService departmentService;

    // All authenticated roles can view stock - dashboards/alerts should be visible to everyone
    public List<InventoryItem> getAllItems() {
        return inventoryItemRepository.findAll();
    }

    public InventoryItem getItemById(Long id) {
        return inventoryItemRepository.findById(id)
                .orElseThrow(() -> new ApiException("Inventory item not found", HttpStatus.NOT_FOUND));
    }

    public List<InventoryItem> getItemsByDepartment(Long departmentId) {
        return inventoryItemRepository.findByDepartmentId(departmentId);
    }

    public List<InventoryItem> getLowStockItems() {
        return inventoryItemRepository.findLowStockItems();
    }

    public InventoryItem createItem(InventoryItemRequest request) {
        if (inventoryItemRepository.existsBySku(request.getSku())) {
            throw new ApiException("An item with this SKU already exists", HttpStatus.CONFLICT);
        }

        Department department = request.getDepartmentId() != null
                ? departmentService.getDepartmentById(request.getDepartmentId())
                : null;

        InventoryItem item = InventoryItem.builder()
                .name(request.getName())
                .sku(request.getSku())
                .quantity(request.getQuantity())
                .reorderThreshold(request.getReorderThreshold())
                .unitPrice(request.getUnitPrice())
                .department(department)
                .lastUpdated(Instant.now())
                .build();

        return inventoryItemRepository.save(item);
    }

    public InventoryItem updateItem(Long id, InventoryItemRequest request) {
        InventoryItem item = getItemById(id);
        Department department = request.getDepartmentId() != null
                ? departmentService.getDepartmentById(request.getDepartmentId())
                : null;

        item.setName(request.getName());
        item.setSku(request.getSku());
        item.setQuantity(request.getQuantity());
        item.setReorderThreshold(request.getReorderThreshold());
        item.setUnitPrice(request.getUnitPrice());
        item.setDepartment(department);
        item.setLastUpdated(Instant.now());

        return inventoryItemRepository.save(item);
    }

    // Any authenticated user can adjust stock levels (e.g. receiving shipments, recording usage)
    public InventoryItem adjustStock(Long id, StockAdjustmentRequest request) {
        InventoryItem item = getItemById(id);
        int newQuantity = item.getQuantity() + request.getDelta();

        if (newQuantity < 0) {
            throw new ApiException("Adjustment would result in negative stock", HttpStatus.BAD_REQUEST);
        }

        item.setQuantity(newQuantity);
        item.setLastUpdated(Instant.now());
        return inventoryItemRepository.save(item);
    }

    public void deleteItem(Long id) {
        InventoryItem item = getItemById(id);
        inventoryItemRepository.delete(item);
    }
}
