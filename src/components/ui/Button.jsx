import { Link } from 'react-router-dom'

export function Button({
  variant = 'primary',
  className = '',
  to,
  href,
  onClick,
  children,
  ...props
}) {
  const classes = `btn btn--${variant} ${className}`

  if (to) {
    return (
      <Link className={classes} to={to} {...props}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a className={classes} href={href} {...props}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={classes} onClick={onClick} {...props}>
      {children}
    </button>
  )
}