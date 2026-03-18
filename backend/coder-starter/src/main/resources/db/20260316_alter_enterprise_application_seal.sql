-- 为企业大学表新增签章相关字段
-- 注意：ddl-auto:update 会自动从 JPA 实体添加字段，此脚本仅供文档参考和手动迁移使用
ALTER TABLE `wcu_enterprise_applications`
  ADD COLUMN IF NOT EXISTS `principal_name` varchar(100) DEFAULT NULL
      COMMENT '校长/负责人姓名（显示在证书签名旁）' AFTER `university_name`,
  ADD COLUMN IF NOT EXISTS `principal_signature_url` varchar(500) DEFAULT NULL
      COMMENT '校长签名图片URL（透明背景PNG，通过OSS上传）' AFTER `principal_name`,
  ADD COLUMN IF NOT EXISTS `seal_image_url` varchar(500) DEFAULT NULL
      COMMENT '学校公章图片URL（透明背景PNG，通过OSS上传）' AFTER `principal_signature_url`;
