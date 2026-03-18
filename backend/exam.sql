-- =====================================================
-- 考试配置模块数据结构定义
-- 表前缀: wcu_
-- 要求: 有表注释、字段注释，不使用外键，关联字段有索引
-- =====================================================

-- =====================================================
-- 1. 试卷主表
-- =====================================================
CREATE TABLE `wcu_exams` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint unsigned NOT NULL DEFAULT '0' COMMENT '机构ID（0=总平台，>0=机构）',
  `course_chapter_id` int NOT NULL DEFAULT '0' COMMENT '所属课程章节ID（0=不挂靠课程，>0=挂靠课程）',
  `title` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '考试名称',
  `description` text COLLATE utf8mb4_general_ci COMMENT '考试说明',
  `duration_minutes` smallint unsigned NOT NULL DEFAULT '60' COMMENT '考试时长（分钟）',
  `total_score` smallint unsigned NOT NULL DEFAULT '100' COMMENT '总分',
  `passing_score` smallint unsigned NOT NULL DEFAULT '60' COMMENT '及格分数',
  `allow_retake` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否允许多次考试（0=否, 1=是）',
  `max_retakes` smallint NOT NULL DEFAULT '-1' COMMENT '最大重考次数（-1=无限）',
  `randomize_questions` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否打乱模块内题目顺序',
  `exam_mode` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '考试模式：0=固定题, 1=随机题目, 2=随机选项',
  `randomize_options` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否随机选项（0=否, 1=是，随机选项模式自动启用）',
  `repeat_question_rate_limit` tinyint unsigned NOT NULL DEFAULT '30' COMMENT '重复题率控制上限（百分比，同考生1月内≤30%，异考生核心题≤20%）',
  `max_screen_switches` tinyint unsigned NOT NULL DEFAULT '3' COMMENT '最大切屏次数（默认3次）',
  `max_screen_switch_duration` smallint unsigned NOT NULL DEFAULT '60' COMMENT '最大切屏累计时长（秒，默认60秒）',
  `enable_camera` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否启用摄像头抓拍（0=否, 1=是）',
  `resume_timeout_minutes` smallint unsigned NOT NULL DEFAULT '15' COMMENT '中途退出恢复时间限制（分钟，默认15分钟）',
  `is_paid` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否付费（0=否, 1=是）',
  `fee_amount` decimal(10,2) DEFAULT NULL COMMENT '费用金额（付费时必填）',
  `valid_days` smallint unsigned NOT NULL DEFAULT '7' COMMENT '付费后有效天数（默认7天）',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT '过期时间（系统自动或手动设置）',
  `status` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '状态：0=草稿, 1=已发布, 2=已下架, 3=已过期',
  `published_at` timestamp NULL DEFAULT NULL COMMENT '发布时间',
  `published_by` bigint unsigned DEFAULT NULL COMMENT '发布人ID',
  `created_by` bigint unsigned DEFAULT NULL COMMENT '创建人ID',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_enterprise` (`enterprise_id`),
  KEY `idx_course` (`course_chapter_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='试卷主表';

-- =====================================================
-- 2. 试卷的内容模块
-- =====================================================
CREATE TABLE `wcu_exam_sections` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `exam_id` int NOT NULL COMMENT '所属试卷ID',
  `title` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '模块标题',
  `description` text COLLATE utf8mb4_general_ci COMMENT '模块说明',
  `sort_order` smallint unsigned NOT NULL DEFAULT '0' COMMENT '模块排序（升序）',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_exam` (`exam_id`),
  KEY `idx_sort` (`exam_id`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='试卷的内容模块';

-- =====================================================
-- 3. 模块选题规则
-- =====================================================
CREATE TABLE `wcu_exam_section_rules` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `section_id` int NOT NULL COMMENT '所属模块ID',
  `question_bank_id` int DEFAULT NULL COMMENT '题库ID（随机题必填，优先使用此字段而非outline_node_id）',
  `outline_node_id` int DEFAULT NULL COMMENT '大纲节点ID（兼容字段，已废弃，随机题请使用question_bank_id）',
  `question_id` int DEFAULT NULL COMMENT '题目ID（固定题必填）',
  `rule_type` tinyint unsigned NOT NULL COMMENT '规则类型：0=固定题（需question_id）, 1=随机题（需question_bank_id和quantity）',
  `question_type` tinyint unsigned DEFAULT NULL COMMENT '题型：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题（用于题型差异化分值，按题型分别创建规则）',
  `quantity` smallint unsigned NOT NULL DEFAULT '1' COMMENT '题目数量（固定题应为1）',
  `score_per_question` tinyint unsigned NOT NULL DEFAULT '1' COMMENT '每题分值',
  `sort_order` smallint unsigned NOT NULL DEFAULT '0' COMMENT '规则排序（升序）',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_section` (`section_id`),
  KEY `idx_question_bank` (`question_bank_id`),
  KEY `idx_outline_node` (`outline_node_id`),
  KEY `idx_question` (`question_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='模块选题规则';

-- =====================================================
-- 4. 用户考试记录及答题快照
-- =====================================================
CREATE TABLE `wcu_exam_attempts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int NOT NULL COMMENT '用户ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `is_paid` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否已付费（0=否, 1=是）',
  `paid_at` timestamp NULL DEFAULT NULL COMMENT '付费时间',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT '考试有效期（付费后7天内有效）',
  `started_at` timestamp NULL DEFAULT NULL COMMENT '开始时间',
  `finished_at` timestamp NULL DEFAULT NULL COMMENT '结束时间',
  `status` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '状态：0=进行中, 1=已完成, 2=超时, 3=放弃, 4=作弊',
  `total_score` decimal(5,2) DEFAULT NULL COMMENT '最终得分',
  `is_passed` tinyint(1) DEFAULT NULL COMMENT '是否通过（0=否, 1=是）',
  `attempt_number` smallint unsigned NOT NULL DEFAULT '1' COMMENT '考试次数（同一用户同一试卷）',
  `questions_snapshot` json NOT NULL COMMENT '题目快照（含题干、选项、分值、原始选项顺序和随机后顺序）',
  `user_answers` json DEFAULT NULL COMMENT '用户答案（key为question_id）',
  `screen_switch_count` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '切屏次数',
  `screen_switch_duration` smallint unsigned NOT NULL DEFAULT '0' COMMENT '切屏累计时长（秒）',
  `is_cheating` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否作弊（0=否, 1=是）',
  `cheating_reason` varchar(500) DEFAULT NULL COMMENT '作弊原因',
  `camera_snapshots` json DEFAULT NULL COMMENT '摄像头抓拍记录（JSON数组，存储抓拍时间戳和图片URL）',
  `last_active_at` timestamp NULL DEFAULT NULL COMMENT '最后活跃时间（用于恢复考试判断）',
  `appeal_status` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '申诉状态：0=无申诉, 1=申诉中, 2=申诉通过, 3=申诉驳回',
  `appeal_reason` text COMMENT '申诉原因',
  `appeal_at` timestamp NULL DEFAULT NULL COMMENT '申诉时间',
  `explanation_available_at` timestamp NULL DEFAULT NULL COMMENT '错题解析开放时间（考试完成后1小时）',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_exam` (`user_id`,`exam_id`),
  KEY `idx_exam` (`exam_id`),
  KEY `idx_status` (`status`),
  KEY `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户考试记录及答题快照';

-- =====================================================
-- 5. 试卷与题库关联表（支持多题库选择）
-- =====================================================
CREATE TABLE `wcu_exam_question_banks` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `question_bank_id` int NOT NULL COMMENT '题库ID',
  `quantity` smallint unsigned NOT NULL DEFAULT '1' COMMENT '抽取题目数量（需为正整数，不超过题库实际题目数）',
  `sort_order` smallint unsigned NOT NULL DEFAULT '0' COMMENT '排序（升序）',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_exam` (`exam_id`),
  KEY `idx_question_bank` (`question_bank_id`),
  KEY `idx_exam_sort` (`exam_id`, `sort_order`),
  UNIQUE KEY `uk_exam_bank` (`exam_id`, `question_bank_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='试卷与题库关联表（支持多题库选择）';

-- =====================================================
-- 6. 试卷状态切换操作日志表（操作留痕）
-- =====================================================
CREATE TABLE `wcu_exam_status_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `old_status` tinyint unsigned NOT NULL COMMENT '原状态：0=草稿, 1=已发布, 2=已下架, 3=已过期',
  `new_status` tinyint unsigned NOT NULL COMMENT '新状态：0=草稿, 1=已发布, 2=已下架, 3=已过期',
  `operator_id` bigint unsigned NOT NULL COMMENT '操作人ID',
  `operator_type` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '操作人类型：0=系统, 1=总管理员, 2=机构管理员',
  `operation_reason` varchar(500) DEFAULT NULL COMMENT '操作原因',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_exam` (`exam_id`),
  KEY `idx_operator` (`operator_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='试卷状态切换操作日志表（操作留痕）';

-- =====================================================
-- 7. 试卷配置模板表（支持模板复用）
-- =====================================================
CREATE TABLE `wcu_exam_templates` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint unsigned NOT NULL DEFAULT '0' COMMENT '机构ID（0=总平台模板，>0=机构模板）',
  `name` varchar(255) NOT NULL COMMENT '模板名称',
  `description` text COMMENT '模板描述',
  `config_data` json NOT NULL COMMENT '配置数据（JSON格式，包含基础信息+题库配置）',
  `created_by` bigint unsigned DEFAULT NULL COMMENT '创建人ID',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_enterprise` (`enterprise_id`),
  KEY `idx_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='试卷配置模板表（支持模板复用）';

-- =====================================================
-- 8. 考试报名记录表（用于控制考生准入）
-- =====================================================
CREATE TABLE `wcu_exam_registrations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int NOT NULL COMMENT '用户ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `is_paid` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否已付费（0=否, 1=是）',
  `paid_at` timestamp NULL DEFAULT NULL COMMENT '付费时间',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT '报名有效期（付费后7天内有效）',
  `status` tinyint unsigned NOT NULL DEFAULT '0' COMMENT '状态：0=已报名, 1=已过期, 2=已取消',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '报名时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_exam` (`user_id`, `exam_id`),
  KEY `idx_exam` (`exam_id`),
  KEY `idx_expires_at` (`expires_at`),
  UNIQUE KEY `uk_user_exam` (`user_id`, `exam_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='考试报名记录表（用于控制考生准入）';

-- =====================================================
-- 9. 考生历史答题记录表（用于重复题率控制，同考生1月内重复题率≤30%）
-- =====================================================
CREATE TABLE `wcu_exam_question_history` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int NOT NULL COMMENT '用户ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `question_id` int NOT NULL COMMENT '题目ID',
  `attempt_id` bigint unsigned NOT NULL COMMENT '考试记录ID（关联wcu_exam_attempts.id）',
  `answered_at` timestamp NULL DEFAULT NULL COMMENT '答题时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_exam` (`user_id`, `exam_id`),
  KEY `idx_user_question` (`user_id`, `question_id`),
  KEY `idx_exam_question` (`exam_id`, `question_id`),
  KEY `idx_attempt` (`attempt_id`),
  KEY `idx_answered_at` (`answered_at`),
  KEY `idx_user_exam_time` (`user_id`, `exam_id`, `answered_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='考生历史答题记录表（用于重复题率控制，同考生1月内重复题率≤30%）';

-- =====================================================
-- 10. 试卷核心题目标记表（用于异考生核心题重复率≤20%控制）
-- =====================================================
CREATE TABLE `wcu_exam_core_questions` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `exam_id` int NOT NULL COMMENT '试卷ID',
  `question_id` int NOT NULL COMMENT '题目ID',
  `is_core` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否核心题（0=否, 1=是，核心题异考生重复率≤20%）',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_exam` (`exam_id`),
  KEY `idx_question` (`question_id`),
  KEY `idx_exam_core` (`exam_id`, `is_core`),
  UNIQUE KEY `uk_exam_question` (`exam_id`, `question_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='试卷核心题目标记表（用于异考生核心题重复率≤20%控制）';
