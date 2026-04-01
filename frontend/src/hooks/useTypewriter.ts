import { useState, useEffect, useMemo } from 'react'

export function useTypewriter(lines: string[], baseDelay = 0, charDelay = 60, linePause = 400) {
  const totalChars = useMemo(() => lines.reduce((sum, l) => sum + l.length, 0), [lines])

  const [charIndex, setCharIndex] = useState(0)
  const [showCursor, setShowCursor] = useState(true)

  useEffect(() => {
    setCharIndex(0)
    let current = 0
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        current++
        setCharIndex(current)
        if (current >= totalChars) {
          clearInterval(interval)
          setTimeout(() => setShowCursor(false), 2000)
        }
      }, charDelay)
      return () => clearInterval(interval)
    }, baseDelay)
    return () => clearTimeout(timeout)
  }, [lines, totalChars, baseDelay, charDelay, linePause])

  const renderedLines: { text: string; charIndex: number; isComplete: boolean }[] = []
  let offset = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const visibleChars = Math.min(Math.max(charIndex - offset, 0), line.length)
    renderedLines.push({
      text: line.slice(0, visibleChars),
      charIndex: visibleChars,
      isComplete: visibleChars >= line.length,
    })
    offset += line.length
    if (visibleChars < line.length) break
  }

  const isTyping = charIndex < totalChars

  return { renderedLines, showCursor: showCursor && isTyping, isTyping, charIndex }
}
