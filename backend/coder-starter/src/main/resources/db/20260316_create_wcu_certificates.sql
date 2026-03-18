-- 证书主表（一考一证）
-- 注意：ddl-auto:update 会自动从 JPA 实体创建表，此脚本仅供文档参考和手动迁移使用
CREATE TABLE IF NOT EXISTS `wcu_certificates` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int NOT NULL COMMENT '用户ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `exam_attempt_id` bigint NOT NULL COMMENT '首次通过的考试记录ID',
  `enterprise_id` bigint NOT NULL COMMENT '机构ID',

  `certificate_number` varchar(30) NOT NULL COMMENT '证书编号（WCU-yyyyMM-EEEE-SSSSSS）',
  `verify_code` varchar(64) NOT NULL COMMENT '验证码（UUID，外部扫码验证用）',
  `hmac_signature` varchar(128) NOT NULL COMMENT 'HMAC-SHA256签名（防篡改）',

  `holder_name` varchar(100) NOT NULL COMMENT '持证人姓名（快照）',
  `holder_gender` int NOT NULL DEFAULT 0 COMMENT '持证人性别：0=未知,1=男,2=女',
  `course_name` varchar(200) NOT NULL COMMENT '课程名称（快照）',
  `university_name` varchar(200) NOT NULL COMMENT '企业大学名称（快照）',
  `principal_name` varchar(100) DEFAULT NULL COMMENT '校长/负责人姓名（快照）',
  `score` decimal(5,2) NOT NULL COMMENT '考试得分',

  `certificate_url` varchar(500) DEFAULT NULL COMMENT '证书PDF文件URL',
  `pdf_generation_status` tinyint NOT NULL DEFAULT 0 COMMENT '0=待生成,1=生成中,2=成功,3=失败',
  `pdf_error_message` varchar(500) DEFAULT NULL COMMENT 'PDF生成失败错误信息',

  `issued_at` datetime NOT NULL COMMENT '颁发日期',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_exam` (`user_id`, `exam_id`),
  UNIQUE KEY `uk_certificate_number` (`certificate_number`),
  UNIQUE KEY `uk_verify_code` (`verify_code`),
  KEY `idx_cert_enterprise_id` (`enterprise_id`),
  KEY `idx_cert_exam_attempt_id` (`exam_attempt_id`),
  KEY `idx_cert_issued_at` (`issued_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='考试证书表（一考一证）';
