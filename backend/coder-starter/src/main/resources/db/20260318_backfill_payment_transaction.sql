-- =====================================================
-- 历史数据补录：从 wcu_payment_order 补录到 wcu_payment_transaction
-- 执行条件：pay_status=1（已支付）且不存在对应流水记录
-- 执行时机：部署 PaymentCompletedEventListener 修复后一次性执行
-- =====================================================

INSERT INTO wcu_payment_transaction (
    enterprise_id,
    payment_number,
    user_id,
    type,
    project_id,
    detail_id,
    company_id,
    fee,
    put_amount,
    pay_type,
    order_id,
    process_id,
    process_pid,
    detail_name,
    is_show,
    paytime,
    createtime,
    created_at,
    updated_at
)
SELECT
    po.enterprise_id,
    CONCAT('SKD', DATE_FORMAT(COALESCE(po.pay_time, po.created_at), '%Y%m%d'), LPAD(po.id, 6, '0')),
    po.user_id,
    1,                                          -- type: 业务收入
    0,                                          -- project_id: 无分类
    COALESCE(po.project_id, 0),                 -- detail_id: 项目ID
    0,                                          -- company_id
    ROUND(po.total_amt / 100, 2),               -- fee: 分转元
    ROUND(po.total_amt / 100, 2),               -- put_amount: 分转元
    CASE po.order_type                          -- pay_type 映射
        WHEN 2 THEN 1                           -- 微信 -> 1
        WHEN 3 THEN 2                           -- 支付宝 -> 2
        ELSE 3                                  -- ICBC/其他 -> 3(网银)
    END,
    po.id,                                      -- order_id
    0,                                          -- process_id
    0,                                          -- process_pid
    CASE                                        -- detail_name: 根据 attach 推断业务类型
        WHEN po.attach LIKE '%"type":2%' OR po.attach LIKE '%enterpriseApplicationId%'
            THEN '企业入驻申请'
        WHEN po.attach LIKE '%"type":1%' OR po.attach LIKE '%"type":4%' OR po.attach LIKE '%registrationRecordId%'
            THEN '报名支付'
        WHEN po.attach LIKE '%"type":3%'
            THEN '考试报名'
        ELSE '历史补录'
    END,
    1,                                          -- is_show
    po.pay_time,                                -- paytime
    COALESCE(po.pay_time, po.created_at),       -- createtime
    NOW(),                                      -- created_at
    NOW()                                       -- updated_at
FROM wcu_payment_order po
WHERE po.pay_status = 1
  AND NOT EXISTS (
      SELECT 1 FROM wcu_payment_transaction pt WHERE pt.order_id = po.id
  );

-- =====================================================
-- 统计优化索引（可选，提升统计查询性能）
-- =====================================================

-- 支付订单统计复合索引
ALTER TABLE wcu_payment_order
ADD INDEX idx_po_stats (enterprise_id, pay_status, pay_time);

-- 支付流水按订单ID查重索引（补录去重用）
ALTER TABLE wcu_payment_transaction
ADD INDEX idx_pt_order_id (order_id);
