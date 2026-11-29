// Logo CPSTECH – phương án A "Khiên an ninh": khiên + lỗ khóa + sóng thẻ từ.
export default function LogoMark({ inverse = false, size = 44 }) {
  const shield = inverse ? '#FFFFFF' : '#C93A1C';
  const inner = inverse ? '#0B1F3A' : '#FFFFFF';
  return (
    <svg className="logo-mark-svg" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d="M50 4 L90 18 V50 C90 74 73 90 50 98 C27 90 10 74 10 50 V18 Z" fill={shield} />
      <path d="M33 40 A24 24 0 0 1 67 40" fill="none" stroke={inner} strokeWidth="5" strokeLinecap="round" />
      <path d="M40 47 A13 13 0 0 1 60 47" fill="none" stroke={inner} strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="60" r="7.5" fill={inner} />
      <path d="M46.5 64 L44 80 H56 L53.5 64 Z" fill={inner} />
    </svg>
  );
}
