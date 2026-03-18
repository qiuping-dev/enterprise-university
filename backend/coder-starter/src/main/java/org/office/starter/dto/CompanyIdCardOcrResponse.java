package org.office.starter.dto;

import java.util.Map;

public class CompanyIdCardOcrResponse {

    private String idCardName;
    private String idCardNumber;
    private String idCardAddress;
    private String idCardValidPeriod;
    private String legalPersonName;
    private String legalRepIdCardFrontUrl;
    private String legalRepIdCardBackUrl;
    private String ocrStatus;
    private Map<String, Object> raw;

    public String getIdCardName() {
        return idCardName;
    }

    public void setIdCardName(String idCardName) {
        this.idCardName = idCardName;
    }

    public String getIdCardNumber() {
        return idCardNumber;
    }

    public void setIdCardNumber(String idCardNumber) {
        this.idCardNumber = idCardNumber;
    }

    public String getIdCardAddress() {
        return idCardAddress;
    }

    public void setIdCardAddress(String idCardAddress) {
        this.idCardAddress = idCardAddress;
    }

    public String getIdCardValidPeriod() {
        return idCardValidPeriod;
    }

    public void setIdCardValidPeriod(String idCardValidPeriod) {
        this.idCardValidPeriod = idCardValidPeriod;
    }

    public String getLegalPersonName() {
        return legalPersonName;
    }

    public void setLegalPersonName(String legalPersonName) {
        this.legalPersonName = legalPersonName;
    }

    public String getLegalRepIdCardFrontUrl() {
        return legalRepIdCardFrontUrl;
    }

    public void setLegalRepIdCardFrontUrl(String legalRepIdCardFrontUrl) {
        this.legalRepIdCardFrontUrl = legalRepIdCardFrontUrl;
    }

    public String getLegalRepIdCardBackUrl() {
        return legalRepIdCardBackUrl;
    }

    public void setLegalRepIdCardBackUrl(String legalRepIdCardBackUrl) {
        this.legalRepIdCardBackUrl = legalRepIdCardBackUrl;
    }

    public String getOcrStatus() {
        return ocrStatus;
    }

    public void setOcrStatus(String ocrStatus) {
        this.ocrStatus = ocrStatus;
    }

    public Map<String, Object> getRaw() {
        return raw;
    }

    public void setRaw(Map<String, Object> raw) {
        this.raw = raw;
    }
}
