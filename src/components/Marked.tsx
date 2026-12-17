// نص فيه *كلمات* بتتلوّن دهبي (النص جاي من قاعدة البيانات)
export default function Marked({ text, className = 'text-gold-300' }: { text: string; className?: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={i} className={className}>
            {part.slice(1, -1)}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}
