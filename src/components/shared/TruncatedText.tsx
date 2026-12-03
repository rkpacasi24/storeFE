import { useState, type MouseEvent } from 'react'
import { Tooltip } from '@mui/material'

interface TruncatedTextProps {
  text?: string | null
  fallback?: string
  align?: 'center' | 'left'
  className?: string
}

/**
 * Single-line text cut with an ellipsis; the full text shows in a tooltip only when it
 * is actually cut. The parent must allow shrinking (`min-w-0` inside a flex row).
 */
export const TruncatedText = ({ text, fallback = '—', align = 'left', className = '' }: TruncatedTextProps) => {
  const [isTruncated, setIsTruncated] = useState(false)
  const alignClass = align === 'center' ? 'mx-auto text-center' : 'text-left'

  if (!text) return <span className={`block ${alignClass} ${className}`}>{fallback}</span>

  const checkTruncation = (event: MouseEvent<HTMLSpanElement>) => {
    const el = event.currentTarget
    setIsTruncated(el.scrollWidth > el.clientWidth)
  }

  return (
    <span className={`block min-w-0 ${alignClass}`}>
      <Tooltip title={isTruncated ? text : ''} placement="top" arrow enterDelay={300}>
        <span onMouseEnter={checkTruncation} className={`inline-block max-w-full truncate align-bottom ${className}`}>
          {text}
        </span>
      </Tooltip>
    </span>
  )
}
