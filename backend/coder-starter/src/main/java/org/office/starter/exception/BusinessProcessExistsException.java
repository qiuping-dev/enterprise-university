package org.office.starter.exception;

import org.office.starter.entity.UserBusinessProcess;

/**
 * 业务流程已存在异常
 * 当用户尝试创建业务流程，但已存在未完成的业务流程时抛出
 */
public class BusinessProcessExistsException extends RuntimeException {
    
    private final UserBusinessProcess existingProcess;
    
    public BusinessProcessExistsException(UserBusinessProcess existingProcess) {
        super("业务进行中");
        this.existingProcess = existingProcess;
    }
    
    public UserBusinessProcess getExistingProcess() {
        return existingProcess;
    }
}

