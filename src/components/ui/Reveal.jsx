import { useInView } from '../../hooks/useInView'

export function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const [ref, inView] = useInView({ threshold: 0.12 })
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? 'reveal--in' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}