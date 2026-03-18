package org.office.starter.service;

import java.awt.image.BufferedImage;
import java.util.List;

public interface ImageTranslationRenderService {

    byte[] render(BufferedImage sourceImage, List<ImageTranslationProviderService.TextBlock> textBlocks, String sourceImageUrl);
}
