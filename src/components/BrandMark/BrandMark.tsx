interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Фирменный знак каталога «Слой»: три слоя, поставленные друг на друга.
 * Собственная графика проекта, не связанная с чужими товарными знаками.
 */
export function BrandMark({ size = 28, className }: BrandMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16 4.4 4 11l12 6.6L28 11 16 4.4Z" fill="#F5F5F7" />
      <path
        d="M4 15.9 16 22.5 28 15.9"
        stroke="#0A84FF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 20.8 16 27.4 28 20.8"
        stroke="#FFB340"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
