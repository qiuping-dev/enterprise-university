import { useMemo, useEffect, useRef } from 'react';
import type { CertificateDTO } from '../../../api/certificate';
import { translateName, translateCompanyName } from '../../../utils/chineseToEnglish';
import certificateTemplate from '../../../assets/images/certificate-template.png';

interface CertificateViewProps {
  certificate: CertificateDTO;
  maxWidth?: number;
}

/**
 * 自动缩放文字：超出容器宽度时等比缩小（不变形）
 */
const FitText = ({
  text, style, className,
}: {
  text: string;
  style?: React.CSSProperties;
  className?: string;
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    const container = containerRef.current;
    if (!el || !container) return;
    // 先重置缩放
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
        justifyContent: (style?.textAlign as string) === 'left' ? 'flex-start'
          : (style?.textAlign as string) === 'right' ? 'flex-end' : 'center',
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
        className={className}
      >
        {text}
      </span>
    </div>
  );
};

const CertificateView = ({ certificate, maxWidth = 600 }: CertificateViewProps) => {

  const holderNameEN = useMemo(() => translateName(certificate.holderName), [certificate.holderName]);
  const courseNameEN = useMemo(() => translateCompanyName(certificate.courseName), [certificate.courseName]);
  const universityNameEN = useMemo(() => translateCompanyName(certificate.universityName), [certificate.universityName]);
  const presidentNameEN = useMemo(
    () => certificate.principalName ? translateName(certificate.principalName) : '',
    [certificate.principalName]
  );

  const formatDateEN = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch { return iso; }
  };

  const validityDate = useMemo(() => {
    try {
      const d = new Date(certificate.issuedAt);
      d.setFullYear(d.getFullYear() + 2);
      return formatDateEN(d.toISOString());
    } catch { return 'Permanent'; }
  }, [certificate.issuedAt]);

  /** 定位容器通用样式 */
  const pos = (top: string, left: string, width: string, height: string): React.CSSProperties => ({
    position: 'absolute', top, left, width, height,
  });

  return (
    <div
      id="certificate-view"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth,
        margin: '0 auto',
        aspectRatio: '2481 / 3508',
      }}
    >
      <img
        src={certificateTemplate}
        alt="Certificate"
        style={{ width: '100%', height: '100%', display: 'block' }}
        draggable={false}
      />

      {/* ① 人名 — 大空白区居中 */}
      <div style={pos('38%', '15%', '70%', '4%')}>
        <FitText text={holderNameEN} style={{ fontWeight: 700, fontSize: 'clamp(14px, 3vw, 22px)' }} />
      </div>

      {/* ② 课程名 — "programme" 后横线 */}
      <div style={pos('45.8%', '46%', '43%', '2.5%')}>
        <FitText text={courseNameEN} style={{ fontWeight: 600, fontSize: 'clamp(8px, 1.6vw, 13px)' }} />
      </div>

      {/* ③ 企业大学名 — "offered by" 后横线 */}
      <div style={pos('49%', '22%', '34%', '2.5%')}>
        <FitText text={universityNameEN} style={{ fontWeight: 600, fontSize: 'clamp(6px, 1.2vw, 11px)' }} />
      </div>

      {/* ④ President — "President:" 下方 */}
      {presidentNameEN && (
        <div style={pos('71%', '39%', '50%', '3%')}>
          <FitText text={presidentNameEN} style={{ fontWeight: 600, fontStyle: 'italic', fontSize: 'clamp(10px, 2vw, 15px)', color: '#333' }} />
        </div>
      )}

      {/* ⑤ Global Number */}
      <div style={pos('87.5%', '3%', '22%', '2%')}>
        <FitText text={certificate.certificateNumber} style={{ fontSize: 'clamp(4px, 0.85vw, 7px)', color: '#333', fontWeight: 400 }} />
      </div>

      {/* ⑥ Validity Period */}
      <div style={pos('87.5%', '75%', '22%', '2%')}>
        <FitText text={validityDate} style={{ fontSize: 'clamp(4px, 0.85vw, 7px)', color: '#333', fontWeight: 400 }} />
      </div>
    </div>
  );
};

export default CertificateView;
