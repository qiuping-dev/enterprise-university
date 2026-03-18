CREATE TABLE IF NOT EXISTS `image_translation_task` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_type` VARCHAR(64) NOT NULL,
  `business_id` BIGINT NOT NULL,
  `json_path` VARCHAR(500) NOT NULL,
  `source_path` VARCHAR(1000) NOT NULL,
  `source_url` VARCHAR(1000) NOT NULL,
  `target_locale` VARCHAR(32) NOT NULL,
  `translated_url` VARCHAR(1000) DEFAULT NULL,
  `provider_name` VARCHAR(64) DEFAULT NULL,
  `status` VARCHAR(32) NOT NULL,
  `error_message` VARCHAR(2000) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_image_translation_task` (`business_type`, `business_id`, `json_path`, `target_locale`),
  KEY `idx_image_translation_business` (`business_type`, `business_id`),
  KEY `idx_image_translation_status` (`status`, `target_locale`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
