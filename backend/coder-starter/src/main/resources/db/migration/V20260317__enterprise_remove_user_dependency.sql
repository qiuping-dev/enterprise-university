-- =====================================================
-- 企业注册去除 wcu_user 依赖
-- 将身份证信息从 wcu_user 迁移到 wcu_enterprise
-- 将联系人姓名迁移到 wcu_company_account
-- =====================================================

-- Step 1: wcu_enterprise 添加法定代表人身份证字段
ALTER TABLE wcu_enterprise ADD COLUMN id_card_name VARCHAR(100) COMMENT '法定代表人身份证姓名';
ALTER TABLE wcu_enterprise ADD COLUMN id_card_number VARCHAR(50) COMMENT '法定代表人身份证号码';
ALTER TABLE wcu_enterprise ADD COLUMN id_card_address VARCHAR(255) COMMENT '法定代表人身份证地址';
ALTER TABLE wcu_enterprise ADD COLUMN id_card_valid_period VARCHAR(100) COMMENT '法定代表人身份证有效期';
ALTER TABLE wcu_enterprise ADD COLUMN legal_rep_id_card_front_url VARCHAR(500) COMMENT '法定代表人身份证正面URL';
ALTER TABLE wcu_enterprise ADD COLUMN legal_rep_id_card_back_url VARCHAR(500) COMMENT '法定代表人身份证反面URL';

-- Step 2: wcu_company_account 添加联系人姓名字段
ALTER TABLE wcu_company_account ADD COLUMN contact_name VARCHAR(100) COMMENT '联系人姓名';

-- Step 3: 从 wcu_user 迁移已有数据到 wcu_enterprise
UPDATE wcu_enterprise e
JOIN wcu_company_account ca ON ca.enterprise_id = e.id
JOIN wcu_user u ON u.id = ca.user_id
SET e.id_card_name = u.id_card_name,
    e.id_card_number = u.id_card_number,
    e.id_card_address = u.id_card_address,
    e.id_card_valid_period = u.id_card_valid_period,
    e.legal_rep_id_card_front_url = u.id_card_front_url,
    e.legal_rep_id_card_back_url = u.id_card_back_url;

-- Step 4: 从 wcu_user 迁移联系人姓名到 wcu_company_account
UPDATE wcu_company_account ca
JOIN wcu_user u ON u.id = ca.user_id
SET ca.contact_name = COALESCE(u.real_name, u.username, '');

-- Step 5: user_id 改为可空（保留字段以便回滚）
ALTER TABLE wcu_company_account MODIFY COLUMN user_id BIGINT NULL;
