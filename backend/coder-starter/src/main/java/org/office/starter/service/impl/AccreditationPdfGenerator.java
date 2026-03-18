package org.office.starter.service.impl;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.office.starter.config.CertificateProperties;
import org.office.starter.entity.AccreditationCertificate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * 认证证书 PDF 生成器
 *
 * 参照 CertificatePdfGenerator 实现：
 *   1. 加载 accreditation-template.png 作为 A4 底图
 *   2. 在指定坐标位置叠加英文文字（企业大学名称、编号、有效期）
 *   3. 生成 PDF 字节流
 *   4. 上传到 OSS，返回下载 URL
 */
@Component
public class AccreditationPdfGenerator {

    private static final Logger logger = LoggerFactory.getLogger(AccreditationPdfGenerator.class);

    /** 认证证书模板（放在 resources/templates/ 下） */
    private static final String TEMPLATE_PATH = "/templates/accreditation-template.png";

    private static final DateTimeFormatter DATE_EN =
            DateTimeFormatter.ofPattern("d MMMM yyyy", java.util.Locale.ENGLISH);

    // 匹配非 ASCII 字符（中文等）
    private static final Pattern NON_ASCII = Pattern.compile("[^\\x00-\\x7F]");

    // A4 竖版 (pt)
    private static final float PW = PDRectangle.A4.getWidth();   // 595.28
    private static final float PH = PDRectangle.A4.getHeight();  // 841.89

    // 像素→点（模板 2481px 宽 → 595.28pt）
    private static final float S = 595.28f / 2481f;

    // ═══════════ 填写坐标（像素值，×S 自动换算为 pt） ═══════════
    // Y 轴以页面底部为 0，所以用 (3508 - 像素Y) × S
    // 实际需根据模板图片微调

    // ① 企业大学名称 — "This certifies that" 下方空白行
    private static final float NAME_Y = (3508 - 1200) * S;
    private static final float NAME_FONT = 22;

    // ② Global Number — 左下角
    private static final float GNUM_X = 230 * S;
    private static final float GNUM_Y = (3508 - 2980) * S;

    // ③ Validity Period to — 右下角
    private static final float VALD_X = 1770 * S;
    private static final float VALD_Y = GNUM_Y;

    private static final Color NAVY = new Color(28, 48, 84);
    private static final Color DARK_GREY = new Color(51, 51, 51);

    private final CertificateProperties properties;
    private final RestTemplate restTemplate;

    public AccreditationPdfGenerator(CertificateProperties properties, RestTemplate restTemplate) {
        this.properties = properties;
        this.restTemplate = restTemplate;
    }

    /**
     * 生成 PDF 并上传 OSS，返回下载 URL
     */
    public String generateAndUpload(AccreditationCertificate cert) {
        try {
            byte[] pdf = generatePdf(cert);
            return uploadToOss(pdf, "ACC-" + cert.getCertificateNumber() + ".pdf");
        } catch (Exception e) {
            logger.error("认证证书PDF生成/上传失败: certId={}", cert.getId(), e);
            throw new RuntimeException("Accreditation PDF generation failed: " + e.getMessage(), e);
        }
    }

    // ──────────────────── PDF 生成 ────────────────────

    private byte[] generatePdf(AccreditationCertificate cert) throws Exception {
        try (PDDocument doc = new PDDocument()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);

            PDFont bold = new PDType1Font(Standard14Fonts.FontName.TIMES_BOLD);
            PDFont regular = new PDType1Font(Standard14Fonts.FontName.TIMES_ROMAN);

            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                // Step 1: 模板底图铺满 A4
                drawTemplateBackground(doc, cs);

                // Step 2: 回填文字

                // ① 企业大学名称（居中，粗体）
                drawCentered(cs, bold, NAME_FONT,
                        toAsciiSafe(cert.getUniversityName()), NAME_Y, NAVY);

                // ② Global Number（左下角）
                drawText(cs, regular, 9,
                        cert.getCertificateNumber(), GNUM_X, GNUM_Y, DARK_GREY);

                // ③ Validity Period to（右下角）
                String validityDate = cert.getExpiresAt() != null
                        ? cert.getExpiresAt().format(DATE_EN) : "Permanent";
                drawText(cs, regular, 9,
                        validityDate, VALD_X, VALD_Y, DARK_GREY);
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            doc.save(baos);
            return baos.toByteArray();
        }
    }

    /**
     * 加载模板底图，参照 CertificatePdfGenerator.drawTemplateBackground()
     */
    private void drawTemplateBackground(PDDocument doc, PDPageContentStream cs) throws Exception {
        try (InputStream is = getClass().getResourceAsStream(TEMPLATE_PATH)) {
            if (is == null) {
                logger.warn("认证证书模板未找到: {}", TEMPLATE_PATH);
                return;
            }

            byte[] rawBytes = is.readAllBytes();

            // 用 ImageIO 读取（无论实际格式是 JPEG 还是 PNG 都能处理）
            BufferedImage bufferedImage = ImageIO.read(new ByteArrayInputStream(rawBytes));
            if (bufferedImage == null) {
                logger.error("无法解析认证证书模板图片");
                return;
            }

            // 重新编码为 PNG 字节（确保格式正确）
            ByteArrayOutputStream pngOut = new ByteArrayOutputStream();
            ImageIO.write(bufferedImage, "PNG", pngOut);
            byte[] pngBytes = pngOut.toByteArray();

            PDImageXObject image = PDImageXObject.createFromByteArray(
                    doc, pngBytes, "accreditation-template.png");
            cs.drawImage(image, 0, 0, PW, PH);
        }
    }

    // ──────────────────── 文字工具 ────────────────────

    /**
     * ASCII 安全处理（Times 字体不支持中文）
     */
    private String toAsciiSafe(String text) {
        if (text == null || text.isBlank()) return "";
        String safe = NON_ASCII.matcher(text).replaceAll("");
        return safe.isBlank() ? "N/A" : safe.trim();
    }

    private void drawText(PDPageContentStream cs, PDFont font, float size,
                          String text, float x, float y, Color color) throws Exception {
        if (text == null || text.isBlank()) return;
        cs.beginText();
        cs.setFont(font, size);
        cs.setNonStrokingColor(color);
        cs.newLineAtOffset(x, y);
        cs.showText(text);
        cs.endText();
    }

    private void drawCentered(PDPageContentStream cs, PDFont font, float size,
                               String text, float y, Color color) throws Exception {
        if (text == null || text.isBlank()) return;
        float tw = font.getStringWidth(text) / 1000 * size;
        drawText(cs, font, size, text, (PW - tw) / 2, y, color);
    }

    // ──────────────────── OSS 上传 ────────────────────
    // 复用 CertificatePdfGenerator 的上传逻辑

    private String uploadToOss(byte[] pdfBytes, String filename) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            ByteArrayResource fileResource = new ByteArrayResource(pdfBytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", fileResource);
            body.add("apiKey", properties.getUploadApiKey());

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    properties.getUploadUrl(), requestEntity, Map.class);

            if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                throw new RuntimeException("OSS upload failed: status=" + response.getStatusCode());
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = response.getBody();
            String pdfUrl = null;

            if (responseBody.get("data") instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> data = (Map<String, Object>) responseBody.get("data");
                pdfUrl = (String) data.get("url");
            } else if (responseBody.get("url") != null) {
                pdfUrl = (String) responseBody.get("url");
            }

            if (pdfUrl == null || pdfUrl.trim().isEmpty()) {
                throw new RuntimeException("OSS upload succeeded but no URL returned");
            }

            // OSS 返回的可能是相对路径，需要拼接域名前缀
            if (!pdfUrl.startsWith("http")) {
                String base = properties.getFileBaseUrl();
                if (!base.endsWith("/") && !pdfUrl.startsWith("/")) {
                    base = base + "/";
                }
                pdfUrl = base + pdfUrl;
            }

            logger.info("认证证书PDF已上传: filename={}, url={}", filename, pdfUrl);
            return pdfUrl;

        } catch (Exception e) {
            logger.error("认证证书PDF上传失败: filename={}", filename, e);
            throw new RuntimeException("Accreditation PDF upload failed: " + e.getMessage(), e);
        }
    }
}
