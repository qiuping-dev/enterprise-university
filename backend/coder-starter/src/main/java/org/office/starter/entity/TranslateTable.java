package org.office.starter.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * 动态翻译表实体
 */
@Entity
@Table(
        name = "translate_tables",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_translate_tables_unique",
                        columnNames = {"table_name", "table_id", "table_field", "translate_type"}
                )
        },
        indexes = {
                @Index(name = "idx_translate_table_lookup", columnList = "table_name,table_id,translate_type"),
                @Index(name = "idx_translate_type", columnList = "translate_type")
        }
)
public class TranslateTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "table_name", nullable = false, length = 100)
    private String tableName;

    @Column(name = "table_id", nullable = false)
    private Long tableId;

    @Column(name = "table_field", nullable = false, length = 255)
    private String tableField;

    @Column(name = "translate_type", nullable = false, length = 32)
    private String translateType;

    @Column(name = "translate_value", nullable = false, columnDefinition = "LONGTEXT")
    private String translateValue;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTableName() {
        return tableName;
    }

    public void setTableName(String tableName) {
        this.tableName = tableName;
    }

    public Long getTableId() {
        return tableId;
    }

    public void setTableId(Long tableId) {
        this.tableId = tableId;
    }

    public String getTableField() {
        return tableField;
    }

    public void setTableField(String tableField) {
        this.tableField = tableField;
    }

    public String getTranslateType() {
        return translateType;
    }

    public void setTranslateType(String translateType) {
        this.translateType = translateType;
    }

    public String getTranslateValue() {
        return translateValue;
    }

    public void setTranslateValue(String translateValue) {
        this.translateValue = translateValue;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
