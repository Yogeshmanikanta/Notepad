interface Props {
  className?: string;
  size?: 'sm' | 'md';
}

export default function NytLabsLogo({ className = '', size = 'md' }: Props) {
  const h = size === 'sm' ? 20 : 28;
  const sq = size === 'sm' ? 14 : 18;
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <svg
        width={sq}
        height={sq}
        viewBox="0 0 18 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="18" height="18" rx="3" fill="#D97757" />
        <text
          x="9"
          y="13.5"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="12"
          fontWeight="bold"
          fill="white"
        >
          N
        </text>
      </svg>
      <span
        className="font-serif tracking-tight"
        style={{ fontSize: h, fontWeight: 500, lineHeight: 1 }}
      >
        NytLabs
      </span>
    </span>
  );
}
