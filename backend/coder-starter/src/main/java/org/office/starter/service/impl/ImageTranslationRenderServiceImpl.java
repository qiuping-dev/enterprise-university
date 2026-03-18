package org.office.starter.service.impl;

import org.office.starter.config.ImageTranslationProperties;
import org.office.starter.service.ImageTranslationProviderService;
import org.office.starter.service.ImageTranslationRenderService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.font.FontRenderContext;
import java.awt.font.LineMetrics;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class ImageTranslationRenderServiceImpl implements ImageTranslationRenderService {

    private static final Logger logger = LoggerFactory.getLogger(ImageTranslationRenderServiceImpl.class);
    private static final int MIN_FONT_SIZE = 12;
    private static final int BLOCK_PADDING = 8;

    private final ImageTranslationProperties properties;

    public ImageTranslationRenderServiceImpl(ImageTranslationProperties properties) {
        this.properties = properties;
    }

    @Override
    public byte[] render(
            BufferedImage sourceImage,
            List<ImageTranslationProviderService.TextBlock> textBlocks,
            String sourceImageUrl
    ) {
        try {
            String format = guessFormat(sourceImageUrl);
            BufferedImage workingImage = new BufferedImage(
                    sourceImage.getWidth(),
                    sourceImage.getHeight(),
                    sourceImage.getColorModel().hasAlpha() ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB
            );

            Graphics2D graphics = workingImage.createGraphics();
            try {
                graphics.drawImage(sourceImage, 0, 0, null);
                graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                graphics.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
                graphics.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);

                for (ImageTranslationProviderService.TextBlock block : textBlocks) {
                    drawBlock(graphics, workingImage, block);
                }
            } finally {
                graphics.dispose();
            }

            try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
                ImageIO.write(workingImage, format, outputStream);
                return outputStream.toByteArray();
            }
        } catch (Exception ex) {
            logger.error("本地重绘翻译图片失败", ex);
            throw new IllegalStateException("本地重绘翻译图片失败: " + ex.getMessage(), ex);
        }
    }

    private void drawBlock(Graphics2D graphics, BufferedImage image, ImageTranslationProviderService.TextBlock block) {
        if (block == null || !StringUtils.hasText(block.translatedText())) {
            return;
        }

        int x = clamp(block.left(), 0, image.getWidth() - 1);
        int y = clamp(block.top(), 0, image.getHeight() - 1);
        int width = clamp(block.width(), 24, image.getWidth() - x);
        int height = clamp(block.height(), 24, image.getHeight() - y);

        graphics.setColor(parseColor(block.backgroundColor(), properties.getDefaultBackgroundColor(), 225));
        graphics.fillRoundRect(x, y, width, height, 12, 12);

        Rectangle innerRect = new Rectangle(
                x + BLOCK_PADDING,
                y + BLOCK_PADDING,
                Math.max(16, width - BLOCK_PADDING * 2),
                Math.max(16, height - BLOCK_PADDING * 2)
        );

        Font font = resolveBestFont(graphics, block.translatedText(), innerRect);
        graphics.setFont(font);
        graphics.setColor(parseColor(block.textColor(), properties.getDefaultTextColor(), 255));

        List<String> lines = wrapText(graphics, block.translatedText(), innerRect.width);
        FontRenderContext context = graphics.getFontRenderContext();
        LineMetrics metrics = font.getLineMetrics("Ag", context);
        int lineHeight = Math.round(metrics.getHeight());
        int totalHeight = lineHeight * lines.size();
        int startY = innerRect.y + Math.max(lineHeight, (innerRect.height - totalHeight) / 2 + lineHeight - Math.round(metrics.getDescent()));

        for (String line : lines) {
            int lineWidth = graphics.getFontMetrics().stringWidth(line);
            int drawX = innerRect.x + Math.max(0, (innerRect.width - lineWidth) / 2);
            graphics.drawString(line, drawX, startY);
            startY += lineHeight;
        }
    }

    private Font resolveBestFont(Graphics2D graphics, String text, Rectangle rect) {
        int fontSize = Math.max(MIN_FONT_SIZE, Math.min(48, rect.height));
        while (fontSize >= MIN_FONT_SIZE) {
            Font font = new Font(properties.getDefaultFontFamily(), Font.BOLD, fontSize);
            graphics.setFont(font);
            List<String> lines = wrapText(graphics, text, rect.width);
            FontRenderContext context = graphics.getFontRenderContext();
            LineMetrics metrics = font.getLineMetrics("Ag", context);
            int totalHeight = Math.round(metrics.getHeight()) * lines.size();
            boolean fitsHeight = totalHeight <= rect.height;
            boolean fitsWidth = true;
            for (String line : lines) {
                if (graphics.getFontMetrics().stringWidth(line) > rect.width) {
                    fitsWidth = false;
                    break;
                }
            }
            if (fitsHeight && fitsWidth) {
                return font;
            }
            fontSize -= 2;
        }
        return new Font(properties.getDefaultFontFamily(), Font.BOLD, MIN_FONT_SIZE);
    }

    private List<String> wrapText(Graphics2D graphics, String text, int maxWidth) {
        List<String> lines = new ArrayList<>();
        if (!StringUtils.hasText(text)) {
            lines.add("");
            return lines;
        }

        String[] paragraphs = text.split("\\R");
        for (String paragraph : paragraphs) {
            if (!StringUtils.hasText(paragraph)) {
                lines.add("");
                continue;
            }

            StringBuilder currentLine = new StringBuilder();
            for (String token : splitTokens(paragraph)) {
                String candidate = currentLine.isEmpty() ? token : currentLine + token;
                if (graphics.getFontMetrics().stringWidth(candidate) <= maxWidth) {
                    currentLine = new StringBuilder(candidate);
                } else {
                    if (!currentLine.isEmpty()) {
                        lines.add(currentLine.toString());
                    }
                    currentLine = new StringBuilder(token.trim().isEmpty() ? token : token.stripLeading());
                    while (graphics.getFontMetrics().stringWidth(currentLine.toString()) > maxWidth && currentLine.length() > 1) {
                        int cut = Math.max(1, currentLine.length() / 2);
                        lines.add(currentLine.substring(0, cut));
                        currentLine = new StringBuilder(currentLine.substring(cut));
                    }
                }
            }
            if (!currentLine.isEmpty()) {
                lines.add(currentLine.toString());
            }
        }

        return lines.isEmpty() ? List.of(text) : lines;
    }

    private List<String> splitTokens(String text) {
        List<String> tokens = new ArrayList<>();
        StringBuilder token = new StringBuilder();
        for (int i = 0; i < text.length(); i++) {
            char current = text.charAt(i);
            token.append(current);
            if (Character.isWhitespace(current) || isCjk(current)) {
                tokens.add(token.toString());
                token = new StringBuilder();
            }
        }
        if (!token.isEmpty()) {
            tokens.add(token.toString());
        }
        return tokens;
    }

    private boolean isCjk(char current) {
        Character.UnicodeBlock block = Character.UnicodeBlock.of(current);
        return block == Character.UnicodeBlock.CJK_UNIFIED_IDEOGRAPHS
                || block == Character.UnicodeBlock.CJK_UNIFIED_IDEOGRAPHS_EXTENSION_A
                || block == Character.UnicodeBlock.CJK_COMPATIBILITY_IDEOGRAPHS;
    }

    private Color parseColor(String candidate, String fallback, int defaultAlpha) {
        String colorValue = StringUtils.hasText(candidate) ? candidate.trim() : fallback;
        try {
            if (colorValue.startsWith("#")) {
                String hex = colorValue.substring(1);
                if (hex.length() == 6) {
                    return new Color(
                            Integer.parseInt(hex.substring(0, 2), 16),
                            Integer.parseInt(hex.substring(2, 4), 16),
                            Integer.parseInt(hex.substring(4, 6), 16),
                            defaultAlpha
                    );
                }
            }
        } catch (Exception ignored) {
        }
        return Objects.equals(fallback, properties.getDefaultTextColor())
                ? new Color(34, 34, 34, defaultAlpha)
                : new Color(255, 255, 255, defaultAlpha);
    }

    private int clamp(int value, int min, int max) {
        return Math.max(min, Math.min(max, value));
    }

    private String guessFormat(String sourceImageUrl) {
        String lower = sourceImageUrl == null ? "" : sourceImageUrl.toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            return "jpg";
        }
        return "png";
    }
}
