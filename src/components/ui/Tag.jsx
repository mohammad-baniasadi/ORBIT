export function Tag({ children, tone = 'muted', className = '' }) {
  return <span className={`tag tag--${tone} ${className}`}>{children}</span>
}
