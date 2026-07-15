package com.stockdesk.repository;

import com.stockdesk.model.InventoryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {
    List<InventoryItem> findByDepartmentId(Long departmentId);

    boolean existsBySku(String sku);

    @Query("SELECT i FROM InventoryItem i WHERE i.quantity <= i.reorderThreshold")
    List<InventoryItem> findLowStockItems();
}
