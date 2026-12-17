import { useEffect, useRef, useState } from 'react'

// عدّاد تنازلي بالثواني (بيقف لما running = false)
export default function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  useEffect(() => {
    end.current = onEnd
  })
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [running])
  useEffect(() => {
    if (running && left === 0) end.current()
  }, [left, running])
  return left
}
