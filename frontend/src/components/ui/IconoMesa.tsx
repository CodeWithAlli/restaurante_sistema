// Icono de mesa de comedor (tablero y patas)
export default function IconoMesa({
  className = '',
  strokeWidth = 1.75,
}: {
  className?: string
  strokeWidth?: number
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.500" y="8" width="19" height="3.500" rx="1" />
      <path d="M5 11.500V19M19 11.500V19M9 11.500V16M15 11.500V16" />
    </svg>
  )
}
