/** The resume PDF, generated from lib/data.ts at build time. A plain link, so it works without JS. */
export function ResumeButton({
  className,
  children,
  onClick,
}: {
  className?: string
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <a
      href="/Vaibhav-Agarwal-Resume.pdf"
      download="Vaibhav-Agarwal-Resume.pdf"
      onClick={onClick}
      className={className}
    >
      {children}
    </a>
  )
}
