CREATE TABLE IF NOT EXISTS `translate_tables` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `table_name` VARCHAR(100) NOT NULL,
  `table_id` BIGINT NOT NULL,
  `table_field` VARCHAR(255) NOT NULL,
  `translate_type` VARCHAR(32) NOT NULL,
  `translate_value` LONGTEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_translate_tables_unique` (`table_name`, `table_id`, `table_field`, `translate_type`),
  KEY `idx_translate_table_lookup` (`table_name`, `table_id`, `translate_type`),
  KEY `idx_translate_type` (`translate_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
