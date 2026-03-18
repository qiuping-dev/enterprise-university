-- =====================================================
-- 支付相关数据表结构定义
-- 表前缀: wcu_
-- 要求: 有表注释、字段注释，不使用外键，不使用敏感关键词，关联字段有索引
-- =====================================================

-- =====================================================
-- 1. 收款主体表
-- =====================================================
CREATE TABLE `wcu_payment_main` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `code` varchar(50) NOT NULL DEFAULT '' COMMENT '主体代码',
  `name` varchar(255) NOT NULL DEFAULT '' COMMENT '主体名称',
  `icbc_app_id` varchar(100) NOT NULL DEFAULT '' COMMENT 'ICBC应用ID',
  `icbc_mer_id` varchar(100) NOT NULL DEFAULT '' COMMENT 'ICBC商户ID',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：1=启用，0=禁用',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注说明',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_code_enterprise` (`code`, `enterprise_id`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_status` (`status`),
  KEY `idx_icbc_app_id` (`icbc_app_id`),
  KEY `idx_icbc_mer_id` (`icbc_mer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收款主体表';

-- =====================================================
-- 2. 服务业务收费配置表
-- =====================================================
CREATE TABLE `wcu_service_fee_config` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint unsigned NOT NULL DEFAULT '0' COMMENT '机构ID：0=总平台，>0=机构',
  `code` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '项目代码（如：profile_register）',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '标题',
  `price` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '价格',
  `currency_id` int unsigned NOT NULL DEFAULT '0' COMMENT '币种ID',
  `set_currency_id` int unsigned NOT NULL DEFAULT '0' COMMENT '设置币种ID',
  `payment_main_id` int unsigned NOT NULL DEFAULT '0' COMMENT '收款主体ID',
  `merge_project_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '捆绑项目ID（多个用逗号分隔）',
  `status` int NOT NULL,
  `is_exempt` int NOT NULL,
  `is_show` int NOT NULL,
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注说明',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_code_enterprise` (`code`,`enterprise_id`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_currency_id` (`currency_id`),
  KEY `idx_set_currency_id` (`set_currency_id`),
  KEY `idx_payment_main_id` (`payment_main_id`),
  KEY `idx_status` (`status`),
  KEY `idx_is_exempt` (`is_exempt`),
  KEY `idx_is_show` (`is_show`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务业务收费配置表';

-- =====================================================
-- 3. 业务流程表
-- =====================================================
CREATE TABLE `wcu_user_business_process` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `process_order_no` varchar(50) NOT NULL DEFAULT '' COMMENT '流程单号',
  `user_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '用户ID',
  `project_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '项目ID',
  `project_code` varchar(100) NOT NULL DEFAULT '' COMMENT '项目代码',
  `project_remark` varchar(255) DEFAULT NULL COMMENT '项目备注',
  `status` tinyint(4) NOT NULL DEFAULT 0 COMMENT '状态：0=进行中，1=已完成，2=已作废',
  `pay_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '关联支付订单ID',
  `attach` text DEFAULT NULL COMMENT '附加信息（JSON格式）',
  `is_exempt` tinyint(4) NOT NULL DEFAULT 2 COMMENT '是否豁免：1=豁免，2=不豁免',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_process_order_no` (`process_order_no`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_project_code` (`project_code`),
  KEY `idx_pay_id` (`pay_id`),
  KEY `idx_status` (`status`),
  KEY `idx_is_exempt` (`is_exempt`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_user_project` (`user_id`, `project_code`, `status`),
  KEY `idx_enterprise_user` (`enterprise_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='业务流程表';

-- =====================================================
-- 4. 支付订单表（合并ICBC和微信订单）
-- =====================================================
CREATE TABLE `wcu_payment_order` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `order_type` tinyint(4) NOT NULL DEFAULT 1 COMMENT '订单类型：1=ICBC工行，2=微信，3=支付宝',
  `merchant_id` varchar(100) DEFAULT NULL COMMENT '商户ID（根据order_type：ICBC用mer_id，微信用mchid）',
  `app_id` varchar(100) DEFAULT NULL COMMENT '应用ID',
  `user_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '用户ID',
  `out_trade_no` varchar(64) NOT NULL DEFAULT '' COMMENT '商户订单号',
  `third_party_order_id` varchar(64) DEFAULT NULL COMMENT '第三方订单号（根据order_type：ICBC用order_id，微信用transaction_id）',
  `total_amt` bigint(20) NOT NULL DEFAULT 0 COMMENT '订单金额（单位：分）',
  `attach` varchar(500) DEFAULT NULL COMMENT '附加信息',
  `remark` varchar(255) DEFAULT NULL COMMENT '订单备注',
  `process_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '业务流程ID',
  `project_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '项目ID',
  `merge_project_id` varchar(255) DEFAULT NULL COMMENT '捆绑项目ID（多个用逗号分隔）',
  `pay_status` tinyint(4) NOT NULL DEFAULT 0 COMMENT '支付状态：0=未支付，1=已支付，2=已退款',
  `pay_time` datetime DEFAULT NULL COMMENT '支付时间',
  `bank_name` varchar(100) DEFAULT NULL COMMENT '银行名称',
  `bank_type` varchar(50) DEFAULT NULL COMMENT '银行类型',
  `currency` varchar(50) DEFAULT NULL COMMENT '币种',
  `currency_code` varchar(10) DEFAULT NULL COMMENT '币种代码',
  `currency_rate` decimal(10,6) DEFAULT NULL COMMENT '汇率',
  `pay_currency` varchar(50) DEFAULT NULL COMMENT '支付币种',
  `pay_currency_code` varchar(10) DEFAULT NULL COMMENT '支付币种代码',
  `pay_currency_rate` decimal(10,6) DEFAULT NULL COMMENT '支付汇率',
  `extra_data` json DEFAULT NULL COMMENT '扩展数据（JSON格式，存储支付方式特有字段：ICBC包含qrcode/qrcode_msg_id/pay_msg_id/cust_id/card_no/channel/tp_*等，微信包含trade_type/trade_state/openid等）',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_out_trade_no` (`out_trade_no`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_order_type` (`order_type`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_third_party_order_id` (`third_party_order_id`),
  KEY `idx_process_id` (`process_id`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_pay_status` (`pay_status`),
  KEY `idx_pay_time` (`pay_time`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_user_status` (`user_id`, `pay_status`),
  KEY `idx_enterprise_user` (`enterprise_id`, `user_id`),
  KEY `idx_order_type_status` (`order_type`, `pay_status`),
  KEY `idx_app_id` (`app_id`),
  KEY `idx_merchant_id` (`merchant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付订单表';

-- =====================================================
-- 5. 支付交易表（支付流水明细）
-- =====================================================
CREATE TABLE `wcu_payment_transaction` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `payment_number` varchar(50) NOT NULL DEFAULT '' COMMENT '支付单号（SKD/FKD开头）',
  `user_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '用户ID',
  `type` tinyint(4) NOT NULL DEFAULT 0 COMMENT '类型：1=业务收入，2=业务支出，3=豁免，4=津贴收入，5=津贴支出',
  `project_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '项目分类ID',
  `detail_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '项目明细ID',
  `company_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '公司ID',
  `fee` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '费用金额',
  `put_amount` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '实付金额',
  `divide_profit` decimal(10,2) DEFAULT NULL COMMENT '分成金额',
  `pay_type` tinyint(4) NOT NULL DEFAULT 3 COMMENT '支付方式：1=微信，2=支付宝，3=网银，4=豁免',
  `order_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '关联订单ID',
  `process_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '业务流程ID',
  `process_pid` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '父业务流程ID（用于捆绑业务）',
  `main_name` varchar(255) DEFAULT NULL COMMENT '收款主体名称',
  `main_icbc_app_id` varchar(100) DEFAULT NULL COMMENT '主体ICBC应用ID',
  `main_icbc_mer_id` varchar(100) DEFAULT NULL COMMENT '主体ICBC商户ID',
  `project_name` varchar(255) DEFAULT NULL COMMENT '项目名称',
  `detail_name` varchar(255) DEFAULT NULL COMMENT '项目明细名称',
  `currency` varchar(50) DEFAULT NULL COMMENT '币种',
  `currency_code` varchar(10) DEFAULT NULL COMMENT '币种代码',
  `currency_rate` decimal(10,6) DEFAULT NULL COMMENT '汇率',
  `pay_currency` varchar(50) DEFAULT NULL COMMENT '支付币种',
  `pay_currency_code` varchar(10) DEFAULT NULL COMMENT '支付币种代码',
  `pay_currency_rate` decimal(10,6) DEFAULT NULL COMMENT '支付汇率',
  `income_type` tinyint(4) NOT NULL DEFAULT 0 COMMENT '收入类型',
  `divide_type` tinyint(4) DEFAULT NULL COMMENT '分成类型：1=收益分成，2=管理津贴，3=运营津贴',
  `son_id` bigint(20) unsigned DEFAULT NULL COMMENT '下级用户ID',
  `is_show` tinyint(4) NOT NULL DEFAULT 1 COMMENT '是否显示：1=显示，2=不显示',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注说明',
  `createtime` datetime DEFAULT NULL COMMENT '创建时间',
  `paytime` datetime DEFAULT NULL COMMENT '支付时间',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间戳',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间戳',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_payment_number` (`payment_number`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_project_id` (`project_id`),
  KEY `idx_detail_id` (`detail_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_process_id` (`process_id`),
  KEY `idx_process_pid` (`process_pid`),
  KEY `idx_son_id` (`son_id`),
  KEY `idx_pay_type` (`pay_type`),
  KEY `idx_is_show` (`is_show`),
  KEY `idx_createtime` (`createtime`),
  KEY `idx_paytime` (`paytime`),
  KEY `idx_user_type` (`user_id`, `type`),
  KEY `idx_user_createtime` (`user_id`, `createtime`),
  KEY `idx_enterprise_user` (`enterprise_id`, `user_id`),
  KEY `idx_main_app_id` (`main_icbc_app_id`),
  KEY `idx_main_mer_id` (`main_icbc_mer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付交易表';

-- =====================================================
-- 6. 退款订单表
-- =====================================================
CREATE TABLE `wcu_order_refund` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `payment_order_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '支付订单ID',
  `payment_transaction_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '支付交易ID',
  `user_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '用户ID',
  `refund_price` decimal(10,2) NOT NULL DEFAULT 0.00 COMMENT '退款金额',
  `refund_no` varchar(64) NOT NULL DEFAULT '' COMMENT '退款单号',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '申请状态：0=取消，1=申请中，2=通过，3=拒绝',
  `refund_status` tinyint(4) NOT NULL DEFAULT 0 COMMENT '退款状态：0=未退款，1=成功，2=失败',
  `remark` varchar(500) DEFAULT NULL COMMENT '申请备注',
  `review_comments` varchar(500) DEFAULT NULL COMMENT '审核意见',
  `review_user_id` bigint(20) unsigned DEFAULT NULL COMMENT '审核人ID',
  `review_time` datetime DEFAULT NULL COMMENT '审核时间',
  `refund_time` datetime DEFAULT NULL COMMENT '退款时间',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_refund_no` (`refund_no`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_payment_order_id` (`payment_order_id`),
  KEY `idx_payment_transaction_id` (`payment_transaction_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_refund_status` (`refund_status`),
  KEY `idx_review_user_id` (`review_user_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_user_status` (`user_id`, `status`),
  KEY `idx_enterprise_user` (`enterprise_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款订单表';

-- =====================================================
-- 7. 支付分类表
-- =====================================================
CREATE TABLE `wcu_payment_category` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `name` varchar(255) NOT NULL DEFAULT '' COMMENT '分类名称',
  `code` varchar(50) NOT NULL DEFAULT '' COMMENT '分类代码',
  `parent_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '父分类ID',
  `sort` int(11) NOT NULL DEFAULT 0 COMMENT '排序',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：1=启用，0=禁用',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注说明',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_code_enterprise` (`code`, `enterprise_id`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_status` (`status`),
  KEY `idx_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付分类表';

-- =====================================================
-- 8. 业务流程日志表
-- =====================================================
CREATE TABLE `wcu_user_business_process_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `user_business_process_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '业务流程ID',
  `content` varchar(500) DEFAULT NULL COMMENT '日志内容',
  `operator_id` bigint(20) unsigned DEFAULT NULL COMMENT '操作人ID',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_user_business_process_id` (`user_business_process_id`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='业务流程日志表';

-- =====================================================
-- 9. 退款日志表
-- =====================================================
CREATE TABLE `wcu_order_refund_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `enterprise_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '机构ID：0=总平台，>0=机构',
  `order_refund_id` bigint(20) unsigned NOT NULL DEFAULT 0 COMMENT '退款订单ID',
  `content` varchar(500) DEFAULT NULL COMMENT '日志内容',
  `operator_id` bigint(20) unsigned DEFAULT NULL COMMENT '操作人ID',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_enterprise_id` (`enterprise_id`),
  KEY `idx_refund_id` (`order_refund_id`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款日志表';

-- =====================================================
-- 索引说明
-- =====================================================
-- 1. 所有关联字段（如 user_id, project_id 等）都创建了索引
-- 2. 状态字段（status, pay_status 等）都创建了索引
-- 3. 时间字段（created_at, pay_time 等）都创建了索引
-- 4. 组合索引用于常见查询场景（如 user_id + status）
-- 5. 未使用外键约束，通过索引保证查询性能
-- 6. 未使用唯一索引，业务唯一性通过应用层保证
-- 7. enterprise_id字段：所有表都添加了enterprise_id字段用于多租户支持
--     - enterprise_id = 0：总平台使用
--     - enterprise_id > 0：机构使用
--     - 所有enterprise_id字段都创建了索引
--     - 对于需要唯一性的字段（如code），创建组合索引（code + enterprise_id），唯一性由应用层保证
-- 8. 表结构优化：
--     - wcu_payment_order：合并了ICBC和微信订单表，使用order_type字段区分支付方式
--     - wcu_payment_transaction：重命名自wcu_payment，更准确地反映交易流水记录的性质
--     - order_type：1=ICBC工行，2=微信，3=支付宝
-- 9. wcu_payment_order字段优化（减少字段冗余）：
--     - 合并商户标识：mer_id + mchid → merchant_id（根据order_type区分）
--     - 合并订单号：order_id + transaction_id → third_party_order_id（根据order_type区分）
--     - 合并支付时间：pay_time + success_time → pay_time（统一支付时间）
--     - 合并金额：total_amt + payer_total → total_amt（统一订单金额）
--     - 合并币种：删除payer_currency，统一使用pay_currency
--     - 扩展字段合并：所有支付方式特有字段统一存储到extra_data JSON字段

-- 币种汇率表
CREATE TABLE `wcu_currency_rates` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `currency` varchar(50) NOT NULL DEFAULT '' COMMENT '币种名称（如：人民币、美元）',
  `currency_code` varchar(10) NOT NULL DEFAULT '' COMMENT '币种代码（如：CNY、USD）',
  `rate` decimal(10,6) NOT NULL DEFAULT 1.000000 COMMENT '汇率（相对于基础货币）',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：1=启用，0=禁用',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_currency_code` (`currency_code`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='币种汇率表';
