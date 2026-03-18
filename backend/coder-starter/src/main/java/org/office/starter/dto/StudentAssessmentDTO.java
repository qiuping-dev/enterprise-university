package org.office.starter.dto;

import java.util.List;

/**
 * 学生考试情况DTO
 */
public class StudentAssessmentDTO {
    private Long studentId;
    private String studentName;
    private List<ExamRecordDTO> examAttempts;  // 考试记录
    private List<CertificateDTO> certificates; // 证书信息

    // Getters and Setters
    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public List<ExamRecordDTO> getExamAttempts() {
        return examAttempts;
    }

    public void setExamAttempts(List<ExamRecordDTO> examAttempts) {
        this.examAttempts = examAttempts;
    }

    public List<CertificateDTO> getCertificates() {
        return certificates;
    }

    public void setCertificates(List<CertificateDTO> certificates) {
        this.certificates = certificates;
    }
}
