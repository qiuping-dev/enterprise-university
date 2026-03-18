package org.office.starter.service.impl;

import org.office.starter.dto.AiPlusEnterpriseInfo;
import org.office.starter.dto.CompanyAuthResponse;
import org.office.starter.dto.CompanyCodeLoginRequest;
import org.office.starter.dto.CompanyLoginRequest;
import org.office.starter.dto.CompanyRegisterRequest;
import org.office.starter.dto.CompanyResetPasswordRequest;
import org.office.starter.entity.CompanyAccount;
import org.office.starter.entity.Enterprise;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.UserToken;
import org.office.starter.repository.CompanyAccountRepository;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.repository.EnterpriseRepository;
import org.office.starter.repository.UserTokenRepository;
import org.office.starter.service.CompanyAuthService;
import org.office.starter.service.SmsService;
import org.office.starter.service.UserTokenService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataAccessException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
public class CompanyAuthServiceImpl implements CompanyAuthService {

    private static final String SOURCE_LOCAL = "LOCAL";

    private final CompanyAccountRepository companyAccountRepository;
    private final EnterpriseRepository enterpriseRepository;
    private final UserTokenRepository userTokenRepository;
    private final UserTokenService userTokenService;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final SmsService smsService;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public CompanyAuthServiceImpl(CompanyAccountRepository companyAccountRepository,
                                  EnterpriseRepository enterpriseRepository,
                                  UserTokenRepository userTokenRepository,
                                  UserTokenService userTokenService,
                                  EnterpriseApplicationRepository enterpriseApplicationRepository,
                                  SmsService smsService) {
        this.companyAccountRepository = companyAccountRepository;
        this.enterpriseRepository = enterpriseRepository;
        this.userTokenRepository = userTokenRepository;
        this.userTokenService = userTokenService;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.smsService = smsService;
    }

    @Override
    @Transactional
    public void register(CompanyRegisterRequest request) {
        if (!Boolean.TRUE.equals(request.getAgreedToTerms())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "请先同意相关协议");
        }

        String phone = normalizePhone(request.getPhone());
        String email = normalizeEmail(request.getEmail());
        String creditCode = normalizeCreditCode(request.getCreditCode());

        // 验证码已在注册流程步骤0通过 /sms/verifyCode 接口校验，此处不再重复校验
        // smsService.verifyCode(normalizeCountryCode(request.getCountryCode()), phone, safeTrim(request.getVerificationCode()));

        if (companyAccountRepository.existsByPhone(phone)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "该手机号已注册，请直接登录");
        }
        if (companyAccountRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "该邮箱已注册，请直接登录");
        }
        if (enterpriseRepository.existsByCreditCode(creditCode)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "该统一社会信用代码已提交过注册资料");
        }

        Enterprise enterprise = new Enterprise();
        enterprise.setEnterpriseId(UUID.randomUUID().toString().replace("-", ""));
        enterprise.setName(safeTrim(request.getCompanyName()));
        enterprise.setPhone(phone);
        enterprise.setContactPerson(safeTrim(request.getContactName()));
        enterprise.setEmail(email);
        enterprise.setCreditCode(creditCode);
        enterprise.setLegalPersonName(safeTrim(request.getLegalPersonName()));
        enterprise.setAddress(safeTrim(request.getCompanyAddress()));
        enterprise.setBusinessLicenseUrl(safeTrim(request.getBusinessLicenseUrl()));
        enterprise.setOperatorIdCardUrl(blankToNull(request.getOperatorIdCardUrl()));
        enterprise.setAuthorizationLetterUrl(blankToNull(request.getAuthorizationLetterUrl()));
        enterprise.setIdCardName(blankToNull(request.getIdCardName()));
        enterprise.setIdCardNumber(blankToNull(request.getIdCardNumber()));
        enterprise.setIdCardAddress(blankToNull(request.getIdCardAddress()));
        enterprise.setIdCardValidPeriod(blankToNull(request.getIdCardValidPeriod()));
        enterprise.setLegalRepIdCardFrontUrl(safeTrim(request.getLegalRepIdCardFrontUrl()));
        enterprise.setLegalRepIdCardBackUrl(safeTrim(request.getLegalRepIdCardBackUrl()));
        enterprise.setSource(SOURCE_LOCAL);
        enterprise.setRegisterStatus("ACTIVE");
        enterprise = enterpriseRepository.save(enterprise);
        Long persistedEnterpriseId = enterprise.getId();
        if (persistedEnterpriseId == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "企业创建失败");
        }
        enterprise.setEnterpriseId(String.valueOf(persistedEnterpriseId));
        enterprise = enterpriseRepository.save(enterprise);

        CompanyAccount account = new CompanyAccount();
        account.setEnterpriseId(enterprise.getId());
        account.setContactName(safeTrim(request.getContactName()));
        account.setLoginName(buildLoginName(enterprise.getId()));
        account.setCountryCode(normalizeCountryCode(request.getCountryCode()));
        account.setPhone(phone);
        account.setEmail(email);
        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        account.setAccountStatus(1);
        companyAccountRepository.save(account);
    }

    @Override
    @Transactional
    public CompanyAuthResponse login(CompanyLoginRequest request) {
        boolean hasCodeLogin = hasText(request.getCode()) || hasText(request.getPhone()) || hasText(request.getEmail());
        if (hasCodeLogin) {
            CompanyCodeLoginRequest codeLoginRequest = new CompanyCodeLoginRequest();
            codeLoginRequest.setCountryCode(request.getCountryCode());
            codeLoginRequest.setPhone(request.getPhone());
            codeLoginRequest.setEmail(request.getEmail());
            codeLoginRequest.setCode(request.getCode());
            return codeLogin(codeLoginRequest);
        }

        String accountValue = safeTrim(request.getAccount());
        String password = request.getPassword();
        if (!hasText(accountValue) || !hasText(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "账号和密码不能为空");
        }

        CompanyAccount account = companyAccountRepository.findByAccount(accountValue)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "账号或密码错误"));
        validateAccountStatus(account);
        if (!passwordEncoder.matches(password, account.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "账号或密码错误");
        }

        return issueTokenAndBuildResponse(account);
    }

    @Override
    @Transactional
    public CompanyAuthResponse codeLogin(CompanyCodeLoginRequest request) {
        if (hasText(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前版本暂不支持邮箱验证码登录");
        }
        String phone = normalizePhone(request.getPhone());
        String code = safeTrim(request.getCode());
        if (!hasText(phone) || !hasText(code)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "手机号和验证码不能为空");
        }

        smsService.verifyCode(normalizeCountryCode(request.getCountryCode()), phone, code);
        CompanyAccount account = companyAccountRepository.findByPhone(phone)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "该手机号未注册，请先完成企业注册"));
        validateAccountStatus(account);
        return issueTokenAndBuildResponse(account);
    }

    @Override
    @Transactional
    public void resetPassword(CompanyResetPasswordRequest request) {
        // 验证密码
        if (!hasText(request.getPassword()) || !hasText(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "新密码不能为空");
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "两次输入的新密码不一致");
        }
        if (request.getPassword().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "密码长度至少 6 位");
        }

        // 通过手机号或邮箱查找账号（验证码已在第一步验证，此处不再验证）
        CompanyAccount account;
        if (hasText(request.getPhone())) {
            String phone = normalizePhone(request.getPhone());
            account = companyAccountRepository.findByPhone(phone)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "该手机号未注册，请先完成企业注册"));
        } else if (hasText(request.getEmail())) {
            String email = request.getEmail().trim().toLowerCase();
            account = companyAccountRepository.findByEmailIgnoreCase(email)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "该邮箱未注册，请先完成企业注册"));
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "手机号或邮箱不能为空");
        }

        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        companyAccountRepository.save(account);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyAuthResponse getCurrentUser(String token) {
        ResolvedCompanyContext context = resolveContext(token);
        return buildAuthResponse(token, context.account, context.enterprise);
    }

    @Override
    @Transactional
    public void logout(String token) {
        if (!hasText(token)) {
            return;
        }
        UserToken userToken = userTokenRepository.findByTokenAndIsValidTrue(token).orElse(null);
        if (userToken != null && SOURCE_LOCAL.equalsIgnoreCase(userToken.getSource())) {
            userTokenService.invalidateToken(token);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AiPlusEnterpriseInfo getEnterpriseInfoByToken(String token) {
        ResolvedCompanyContext context = resolveContext(token);
        return buildEnterpriseInfo(context.enterprise);
    }

    private CompanyAuthResponse issueTokenAndBuildResponse(CompanyAccount account) {
        account.setLastLoginAt(LocalDateTime.now());
        companyAccountRepository.save(account);

        Long accountId = account.getId();
        Long enterpriseId = account.getEnterpriseId();
        if (accountId == null || enterpriseId == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "企业账号数据不完整");
        }

        userTokenRepository.invalidateTokensByAccountIdAndSource(accountId, SOURCE_LOCAL);

        Enterprise enterprise = enterpriseRepository.findById(enterpriseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "企业信息不存在"));

        String displayName = preferredDisplayName(account, enterprise);
        String token = UUID.randomUUID().toString().replace("-", "");
        Map<String, String> tokenParams = new LinkedHashMap<>();
        tokenParams.put("username", displayName);
        tokenParams.put("phone_number", account.getPhone());
        tokenParams.put("email", account.getEmail());
        tokenParams.put("login_type", "enterprise");
        tokenParams.put("enterprise_id", String.valueOf(enterprise.getId()));
        tokenParams.put("enterprise_name", enterprise.getName());
        tokenParams.put("source", SOURCE_LOCAL);
        tokenParams.put("account_id", String.valueOf(accountId));
        userTokenService.saveToken(token, tokenParams);

        return buildAuthResponse(token, account, enterprise);
    }

    private CompanyAuthResponse buildAuthResponse(String token, CompanyAccount account, Enterprise enterprise) {
        CompanyAuthResponse response = new CompanyAuthResponse();
        response.setSystemToken(token);
        response.setToken(token);

        String displayName = preferredDisplayName(account, enterprise);
        CompanyAuthResponse.UserInfo userInfo = new CompanyAuthResponse.UserInfo();
        userInfo.setId(account.getId());
        userInfo.setUserId(account.getId() == null ? null : String.valueOf(account.getId()));
        userInfo.setUsername(displayName);
        userInfo.setEnterpriseId(enterprise.getId());
        userInfo.setEnterpriseName(enterprise.getName());
        userInfo.setPhone(account.getPhone());
        userInfo.setEmail(account.getEmail());

        response.setUser(userInfo);
        response.setEnterpriseInfo(buildEnterpriseInfo(enterprise));
        return response;
    }

    private AiPlusEnterpriseInfo buildEnterpriseInfo(Enterprise enterprise) {
        AiPlusEnterpriseInfo info = new AiPlusEnterpriseInfo();
        info.setId(enterprise.getId().intValue());
        info.setName(enterprise.getName());
        info.setCreditCode(enterprise.getCreditCode());
        info.setAddress(enterprise.getAddress());
        info.setPhone(enterprise.getPhone());
        info.setEmail(enterprise.getEmail());

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("legalPersonName", enterprise.getLegalPersonName());
        data.put("applicationStatus", computeApplicationStatus(enterprise.getId()));
        data.put("businessLicenseUrl", enterprise.getBusinessLicenseUrl());
        data.put("legalRepIdCardFrontUrl", enterprise.getLegalRepIdCardFrontUrl());
        data.put("legalRepIdCardBackUrl", enterprise.getLegalRepIdCardBackUrl());
        data.put("operatorIdCardUrl", enterprise.getOperatorIdCardUrl());
        data.put("authorizationLetterUrl", enterprise.getAuthorizationLetterUrl());
        data.put("isLocalAccount", false);
        info.setData(data);
        return info;
    }

    private Integer computeApplicationStatus(Long enterpriseId) {
        try {
            Optional<EnterpriseApplication> application = enterpriseApplicationRepository
                    .findFirstByEnterpriseIdOrderByStatusDescCreatedAtDesc(enterpriseId);
            return application.map(EnterpriseApplication::getStatus).orElse(-1);
        } catch (DataAccessException ex) {
            return -1;
        } catch (RuntimeException ex) {
            String message = ex.getMessage();
            if (message != null && (message.contains("wcu_enterprise_applications") || message.contains("enterprise_applications"))) {
                return -1;
            }
            throw ex;
        }
    }

    private ResolvedCompanyContext resolveContext(String token) {
        if (!hasText(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "未登录");
        }
        UserToken userToken = userTokenRepository.findByTokenAndIsValidTrue(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token已失效，请重新登录"));
        if (!SOURCE_LOCAL.equalsIgnoreCase(userToken.getSource()) || userToken.getAccountId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "当前token不属于企业内部认证");
        }

        Long accountId = Objects.requireNonNull(userToken.getAccountId());
        CompanyAccount account = companyAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "企业账号不存在"));
        Long enterpriseId = account.getEnterpriseId();
        if (enterpriseId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "企业账号数据不完整");
        }
        Enterprise enterprise = enterpriseRepository.findById(enterpriseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "企业信息不存在"));
        return new ResolvedCompanyContext(account, enterprise);
    }

    private void validateAccountStatus(CompanyAccount account) {
        if (account.getAccountStatus() == null || account.getAccountStatus() != 1) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "账号已被禁用，请联系管理员");
        }
    }

    private String preferredDisplayName(CompanyAccount account, Enterprise enterprise) {
        if (hasText(account.getContactName())) {
            return safeTrim(account.getContactName());
        }
        if (hasText(enterprise.getContactPerson())) {
            return safeTrim(enterprise.getContactPerson());
        }
        return "企业用户";
    }

    private String normalizePhone(String phone) {
        return safeTrim(phone);
    }

    private String normalizeEmail(String email) {
        return safeTrim(email).toLowerCase();
    }

    private String normalizeCreditCode(String creditCode) {
        return safeTrim(creditCode).toUpperCase();
    }

    private String normalizeCountryCode(String countryCode) {
        String value = safeTrim(countryCode);
        if (!hasText(value)) {
            return "+86";
        }
        return value.startsWith("+") ? value : "+" + value;
    }

    private String buildLoginName(Long enterpriseId) {
        return "company_" + enterpriseId;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }

    private String blankToNull(String value) {
        return hasText(value) ? value.trim() : null;
    }

    private record ResolvedCompanyContext(CompanyAccount account, Enterprise enterprise) {
    }
}
