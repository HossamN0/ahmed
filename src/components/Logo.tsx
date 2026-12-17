import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-1.5 shrink-0">
      <span className="text-glow text-3xl font-extrabold leading-none">فانوس</span>
      <img src="/img/mascot.webp" alt="" className="mascot-img h-10 w-auto" />
    </Link>
  )
}
