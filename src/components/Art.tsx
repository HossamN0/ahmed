// صورة الكارت، ولو مفيش صورة: كتابة عربي كبيرة على خلفية ملوّنة
const BG = ['from-[#3a4aa8] to-[#0b1242]', 'from-[#7c3aed] to-[#1e1b4b]', 'from-[#0891b2] to-[#0b1242]', 'from-[#db2777] to-[#3b0764]', 'from-[#16a34a] to-[#052e16]']
const FG = ['#ffd23a', '#4cc3ff', '#ff6fb5', '#5be37a', '#ff9b3d']

export default function Art({ image, art, alt = '', ratio, index = 0, className = '' }: { image?: string; art?: string; alt?: string; ratio: string; index?: number; className?: string }) {
  if (image) return <img src={image} alt={alt} loading="lazy" decoding="async" className={`${ratio} w-full object-cover ${className}`} />
  return (
    <div role="img" aria-label={alt || art} className={`${ratio} grid w-full place-items-center bg-gradient-to-br ${BG[index % BG.length]} ${className}`}>
      <span className="text-3d px-2 text-center text-5xl leading-tight font-extrabold sm:text-6xl" style={{ color: FG[index % FG.length] }}>
        {art}
      </span>
    </div>
  )
}
