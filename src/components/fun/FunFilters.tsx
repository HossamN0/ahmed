import { useRef } from 'react'
import { m as motion } from 'motion/react'
import type { FunCategory } from '../../api/types'
import { pop } from '../../lib/sound'

// بحث + أزرار التصنيفات (الكل / مغامرات / ...) للكرتون والألعاب
export default function FunFilters({
  placeholder,
  query,
  onQuery,
  categories,
  cat,
  onCat,
}: {
  placeholder: string
  query: string
  onQuery: (q: string) => void
  categories: FunCategory[]
  cat: string | null
  onCat: (c: string | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const chips = [{ slug: null, title: 'الكل', icon: null as string | null }, ...categories]
  return (
    <div className="mx-auto mt-8 max-w-3xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          input.current?.blur()
        }}
        className="glass-gold flex items-center gap-2 rounded-full py-1.5 ps-5 pe-1.5"
      >
        <span aria-hidden className="text-2xl text-gold-300">
          🔍
        </span>
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 flex-1 bg-transparent py-2 text-lg font-bold outline-none placeholder:text-lilac/80"
        />
        <button type="submit" className="btn-gold rounded-full px-5 py-2 text-lg font-extrabold">
          بحث ⚙
        </button>
      </form>
      <div className="no-scrollbar -mx-3 mt-4 flex gap-2 overflow-x-auto px-3 pb-2 sm:justify-center" role="tablist" aria-label="التصنيفات">
        {chips.map((c, i) => {
          const on = cat === c.slug
          return (
            <motion.button
              key={c.slug ?? 'all'}
              role="tab"
              aria-selected={on}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.06 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => (pop(1.2), onCat(c.slug))}
              className={`shrink-0 rounded-full border-2 px-5 py-1.5 text-lg font-extrabold whitespace-nowrap transition ${
                on ? 'btn-gold border-gold-200' : 'border-gold-400/50 bg-night-900/60 text-gold-100 hover:border-gold-300'
              }`}
            >
              {c.icon && <span className="me-1.5">{c.icon}</span>}
              {c.title}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

