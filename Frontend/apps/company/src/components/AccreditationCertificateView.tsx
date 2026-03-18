import { useMemo, useRef, useEffect } from 'react';
import type { AccreditationCertificateDTO } from '../api/accreditationCertificate';
import { translateCompanyName } from '../utils/chineseToEnglish';
import accreditationTemplate from '../assets/images/accreditation-template.png';

interface Props {
  certificate: AccreditationCertificateDTO;
  maxWidth?: number;
}

/**
 * 自动缩放文字：超出容器宽度时等比缩小
 * 参照 user 端 CertificateView.tsx 的 FitText 组件
 */
const FitText = ({
  text,
  style,
}: {
  text: string;
  style?: React.CSSProperties;
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    const container = containerRef.current;
    if (!el || !container) return;
    el.style.transform = 'scale(1)';
    const ratio = container.clientWidth / el.scrollWidth;
    if (ratio < 1) {
      el.style.transform = `scale(${ratio})`;
    }
  }, [text]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <span
        ref={spanRef}
        style={{
          fontFamily: '"Times New Roman", Times, serif',
          color: '#1c3054',
          whiteSpace: 'nowrap',
          display: 'inline-block',
          transformOrigin: 'center center',
          ...style,
        }}
      >
        {text}
      </span>
    </div>
  );
};

/**
 * 认证证书预览组件
 * 模板底图 + 绝对定位文字叠加，参照 CertificateView.tsx
 * 证书上的企业名称使用英文翻译（translateCompanyName）
 */
const AccreditationCertificateView = ({ certificate, maxWidth }: Props) => {
  // 企业大学名称翻译为英文
  const universityNameEN = useMemo(
    () => translateCompanyName(certificate.universityName),
    [certificate.universityName]
  );

  const validityDate = useMemo(() => {
    if (!certificate.expiresAt) return 'Permanent';
    try {
      return new Date(certificate.expiresAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return certificate.expiresAt;
    }
  }, [certificate.expiresAt]);

  /** 绝对定位辅助 */
  const pos = (
    top: string,
    left: string,
    width: string,
    height: string
  ): React.CSSProperties => ({
    position: 'absolute',
    top,
    left,
    width,
    height,
  });

  return (
    <div
      id="accreditation-certificate-view"
      style={{
        position: 'relative',
        height: '100%',
        maxWidth: maxWidth ?? '100%',
        margin: '0 auto',
        aspectRatio: '2481 / 3508',
        overflow: 'hidden',
      }}
    >
      <img
        src={accreditationTemplate}
        alt="Certificate of Accreditation"
        style={{ width: '100%', height: '100%', display: 'block' }}
        draggable={false}
      />

      {/* ① 企业大学名称（英文翻译）— "This certifies that" 下方 */}
      <div style={pos('39%', '15%', '70%', '4%')}>
        <FitText
          text={universityNameEN}
          style={{
            fontWeight: 700,
            fontSize: 'clamp(12px, 2.5vw, 20px)',
          }}
        />
      </div>

      {/* ② Global Number — 左下角 */}
      <div style={pos('87.5%', '3%', '22%', '2%')}>
        <FitText
          text={certificate.certificateNumber}
          style={{
            fontSize: 'clamp(4px, 0.85vw, 7px)',
            color: '#333',
            fontWeight: 400,
          }}
        />
      </div>

      {/* ③ Validity Period to — 右下角 */}
      <div style={pos('87.5%', '75%', '22%', '2%')}>
        <FitText
          text={validityDate}
          style={{
            fontSize: 'clamp(4px, 0.85vw, 7px)',
            color: '#333',
            fontWeight: 400,
          }}
        />
      </div>
    </div>
  );
};

export default AccreditationCertificateView;
