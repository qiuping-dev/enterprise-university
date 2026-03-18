package org.office.starter.dto;

/**
 * 目录DTO，仅包含目录ID和目录名称
 */
public class DirectoryDTO {
    private Long id;
    private String directoryName;

    public DirectoryDTO() {
    }

    public DirectoryDTO(Long id, String directoryName) {
        this.id = id;
        this.directoryName = directoryName;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDirectoryName() {
        return directoryName;
    }

    public void setDirectoryName(String directoryName) {
        this.directoryName = directoryName;
    }
}





















