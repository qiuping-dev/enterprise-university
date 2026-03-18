package org.office.starter.service;

import org.office.starter.entity.ImageTranslationTask;

import java.util.List;

public interface CustomWebsiteImageTranslationService {

    void triggerAsync(Long configId);

    List<ImageTranslationTask> listTasks(Long configId);
}
