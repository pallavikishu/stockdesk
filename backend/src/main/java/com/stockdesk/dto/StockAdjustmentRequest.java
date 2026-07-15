package com.stockdesk.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StockAdjustmentRequest {
    @NotNull(message = "Delta is required (positive to add stock, negative to remove)")
    private Integer delta;
}
