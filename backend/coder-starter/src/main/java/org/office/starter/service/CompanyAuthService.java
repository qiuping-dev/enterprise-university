package org.office.starter.service;

import org.office.starter.dto.AiPlusEnterpriseInfo;
import org.office.starter.dto.CompanyAuthResponse;
import org.office.starter.dto.CompanyCodeLoginRequest;
import org.office.starter.dto.CompanyLoginRequest;
import org.office.starter.dto.CompanyRegisterRequest;
import org.office.starter.dto.CompanyResetPasswordRequest;

public interface CompanyAuthService {

    void register(CompanyRegisterRequest request);

    CompanyAuthResponse login(CompanyLoginRequest request);

    CompanyAuthResponse codeLogin(CompanyCodeLoginRequest request);

    void resetPassword(CompanyResetPasswordRequest request);

    CompanyAuthResponse getCurrentUser(String token);

    void logout(String token);

    AiPlusEnterpriseInfo getEnterpriseInfoByToken(String token);
}
