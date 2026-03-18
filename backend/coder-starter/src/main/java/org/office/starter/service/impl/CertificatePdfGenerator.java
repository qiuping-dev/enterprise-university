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
import org.office.starter.entity.Certificate;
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
 * 证书 PDF 生成器
 *
 * 将 certificate-template 图片铺满 A4 作为底图，
 * 在横线位置叠加英文文字。
 *
 * 注意：
 *   - 后端 PDF 写入的文字必须是纯英文/ASCII（Times 字体不支持中文）
 *   - 中文内容在写入前会被过滤为 ASCII 安全字符串（去掉中文字符）
 *   - 真正的中文→英文翻译在前端完成，PDF 只做兜底
 */
@Component
public class CertificatePdfGenerator {

    private static final Logger logger = LoggerFactory.getLogger(CertificatePdfGenerator.class);

    private static final String TEMPLATE_PATH = "/templates/certificate-template.png";

    private static final DateTimeFormatter DATE_EN =
            DateTimeFormatter.ofPattern("d MMMM yyyy", java.util.Locale.ENGLISH);

    // 匹配非 ASCII 字符（中文等）
    private static final Pattern NON_ASCII = Pattern.compile("[^\\x00-\\x7F]");

    // A4 竖版 (pt)
    private static final float PW = PDRectangle.A4.getWidth();   // 595.28
    private static final float PH = PDRectangle.A4.getHeight();  // 841.89

    // 像素→点 (2481px → 595.28pt)
    private static final float S = 595.28f / 2481f;

    // ═══════════════ 填写坐标（像素值，自动换算为 pt） ═══════════════

    // ① 人名
    private static final float NAME_Y = (3508 - 1390) * S;
    private static final float NAME_FONT = 20;

    // ② 课程名 — "programme" 后横线
    private static final float PROG_Y = (3508 - 1685) * S;
    private static final float PROG_X = 1100 * S;
    private static final float PROG_FONT = 13;

    // ③ 企业名 — "offered by" 后横线
    private static final float UNI_Y = (3508 - 1750) * S;
    private static final float UNI_X = 380 * S;
    private static final float UNI_FONT = 13;

    // ④ President
    private static final float PRES_Y = (3508 - 2430) * S;
    private static final float PRES_FONT = 14;

    // ⑤ Global Number
    private static final float GNUM_X = 230 * S;
    private static final float GNUM_Y = (3508 - 2980) * S;

    // ⑥ Validity Period
    private static final float VALD_X = 1770 * S;
    private static final float VALD_Y = GNUM_Y;

    private static final Color NAVY      = new Color(28, 48, 84);
    private static final Color DARK_GREY = new Color(51, 51, 51);

    private final CertificateProperties properties;
    private final RestTemplate restTemplate;

    public CertificatePdfGenerator(CertificateProperties properties, RestTemplate restTemplate) {
        this.properties = properties;
        this.restTemplate = restTemplate;
    }

    public String generateAndUpload(Certificate cert) {
        try {
            byte[] pdf = generatePdf(cert);
            return uploadToOss(pdf, cert.getCertificateNumber() + ".pdf");
        } catch (Exception e) {
            logger.error("Failed to generate/upload certificate PDF: certId={}", cert.getId(), e);
            throw new RuntimeException("Certificate PDF generation failed: " + e.getMessage(), e);
        }
    }

    // ──────────────────────── PDF 生成 ──────────────────────────

    private byte[] generatePdf(Certificate cert) throws Exception {
        try (PDDocument doc = new PDDocument()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);

            PDFont bold    = new PDType1Font(Standard14Fonts.FontName.TIMES_BOLD);
            PDFont regular = new PDType1Font(Standard14Fonts.FontName.TIMES_ROMAN);
            PDFont italic  = new PDType1Font(Standard14Fonts.FontName.TIMES_ITALIC);

            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {

                // Step 1: 模板底图
                drawTemplateBackground(doc, cs);

                // Step 2: 填写文字（全部确保是 ASCII 安全的）

                // ① 人名
                drawCentered(cs, bold, NAME_FONT,
                        toAsciiSafe(cert.getHolderName()), NAME_Y, NAVY);

                // ② 课程名
                drawText(cs, bold, PROG_FONT,
                        toAsciiSafe(cert.getCourseName()), PROG_X, PROG_Y, NAVY);

                // ③ 企业名
                drawText(cs, bold, UNI_FONT,
                        toAsciiSafe(cert.getUniversityName()), UNI_X, UNI_Y, NAVY);

                // ④ President
                String president = cert.getPrincipalName();
                if (president != null && !president.isBlank()) {
                    drawCentered(cs, italic, PRES_FONT,
                            toAsciiSafe(president), PRES_Y, DARK_GREY);
                }

                // ⑤ Global Number
                drawText(cs, regular, 9,
                        cert.getCertificateNumber(), GNUM_X, GNUM_Y, DARK_GREY);

                // ⑥ Validity Period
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
     * 加载模板图片并铺满 A4。
     * 模板文件可能是 JPEG 格式但扩展名为 .png，
     * 所以用 ImageIO 先读取再重新编码为真正的 PNG 字节。
     */
    private void drawTemplateBackground(PDDocument doc, PDPageContentStream cs) throws Exception {
        try (InputStream is = getClass().getResourceAsStream(TEMPLATE_PATH)) {
            if (is == null) {
                logger.warn("证书模板图片未找到: {}", TEMPLATE_PATH);
                return;
            }

            byte[] rawBytes = is.readAllBytes();

            // 用 ImageIO 读取（无论实际格式是 JPEG 还是 PNG 都能处理）
            BufferedImage bufferedImage = ImageIO.read(new ByteArrayInputStream(rawBytes));
            if (bufferedImage == null) {
                logger.error("无法解析模板图片");
                return;
            }

            // 重新编码为 PNG 字节（确保格式正确）
            ByteArrayOutputStream pngOut = new ByteArrayOutputStream();
            ImageIO.write(bufferedImage, "PNG", pngOut);
            byte[] pngBytes = pngOut.toByteArray();

            PDImageXObject image = PDImageXObject.createFromByteArray(doc, pngBytes, "certificate-template.png");
            cs.drawImage(image, 0, 0, PW, PH);
        }
    }

    // ──────────────────── 文字工具 ───────────────────────────

    /**
     * 确保文字是 ASCII 安全的（Times 字体只支持 WinAnsiEncoding）。
     * 中文字符会被移除，只保留英文/数字/标点。
     * 真正的翻译在前端完成，这里只是兜底防止崩溃。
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

    // ──────────────────── OSS 上传 ──────────────────────────────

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

            // OSS 返回的可能是相对路径（如 storage/material/xxx.pdf），需要拼接域名前缀
            if (!pdfUrl.startsWith("http")) {
                String base = properties.getFileBaseUrl();
                if (!base.endsWith("/") && !pdfUrl.startsWith("/")) {
                    base = base + "/";
                }
                pdfUrl = base + pdfUrl;
            }

            logger.info("Certificate PDF uploaded: filename={}, url={}", filename, pdfUrl);
            return pdfUrl;

        } catch (Exception e) {
            logger.error("Certificate PDF upload failed: filename={}", filename, e);
            throw new RuntimeException("Certificate PDF upload failed: " + e.getMessage(), e);
        }
    }
}
