ALTER TABLE wcu_user_token
    ADD COLUMN IF NOT EXISTS access_token TEXT NULL COMMENT '新AiPlus access token' AFTER ai_plus_token,
    ADD COLUMN IF NOT EXISTS refresh_token TEXT NULL COMMENT '新AiPlus refresh token' AFTER access_token,
    ADD COLUMN IF NOT EXISTS access_token_expire_at DATETIME NULL COMMENT 'access token 过期时间' AFTER refresh_token,
    ADD COLUMN IF NOT EXISTS refresh_token_expire_at DATETIME NULL COMMENT 'refresh token 过期时间' AFTER access_token_expire_at,
    ADD COLUMN IF NOT EXISTS app VARCHAR(20) NULL COMMENT '个人侧应用标识 user/office' AFTER source,
    ADD COLUMN IF NOT EXISTS aiplus_user_id VARCHAR(100) NULL COMMENT '新AiPlus用户ID' AFTER uuid;

UPDATE wcu_user_token
SET access_token = COALESCE(access_token, ai_plus_token)
WHERE access_token IS NULL AND ai_plus_token IS NOT NULL;

UPDATE wcu_user_token
SET source = 'AI_PLUS'
WHERE source IS NULL AND (ai_plus_token IS NOT NULL OR access_token IS NOT NULL);

CREATE INDEX idx_user_token_app ON wcu_user_token(app);
CREATE INDEX idx_user_token_aiplus_user_id ON wcu_user_token(aiplus_user_id);
