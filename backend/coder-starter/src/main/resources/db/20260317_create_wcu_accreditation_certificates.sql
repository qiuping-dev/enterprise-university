-- 企业入驻认证证书表
-- 当企业入驻申请审核通过后，自动颁发认证证书（一企一证）

CREATE TABLE IF NOT EXISTS `wcu_accreditation_certificates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',

  -- 关联企业申请
  `enterprise_application_id` bigint NOT NULL COMMENT '企业入驻申请ID（关联 wcu_enterprise_applications.id）',
  `enterprise_id` bigint DEFAULT NULL COMMENT '企业ID（关联 wcu_enterprise.id）',

  -- 证书正文（生成时快照）
  `certificate_number` varchar(50) NOT NULL COMMENT '认证编号（全局唯一，格式：WCU-ACC-yyyyMM-SSSSSS）',
  `university_name` varchar(255) NOT NULL COMMENT '企业大学名称（证书上显示的名称）',

  -- 证书PDF文件（生成后上传OSS）
  `certificate_url` varchar(500) DEFAULT NULL COMMENT '证书PDF的OSS下载地址',
  `pdf_generation_status` tinyint NOT NULL DEFAULT 0 COMMENT 'PDF生成状态：0=待生成, 1=生成中, 2=成功, 3=失败',
  `pdf_error_message` varchar(500) DEFAULT NULL COMMENT 'PDF生成失败的错误信息',

  -- 验证与防伪
  `verify_code` varchar(64) NOT NULL COMMENT '验证码（UUID，扫码验证用）',
  `hmac_signature` varchar(128) NOT NULL COMMENT 'HMAC-SHA256签名（防篡改）',

  -- 有效期
  `issued_at` timestamp NOT NULL COMMENT '颁发日期',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT '有效期截止（NULL=永久）',

  -- 时间戳
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_acc_cert_number` (`certificate_number`),
  UNIQUE KEY `uk_acc_enterprise_app` (`enterprise_application_id`),
  UNIQUE KEY `uk_acc_verify_code` (`verify_code`),
  KEY `idx_acc_enterprise_id` (`enterprise_id`),
  KEY `idx_acc_issued_at` (`issued_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='企业入驻认证证书表（一企一证）';
