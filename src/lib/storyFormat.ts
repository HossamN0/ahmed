// كتابة السن والمدة بالأرقام العربي، وفلتر السن
import type { Story } from '../api/types'

export type StoryAge = 'all' | '4-6' | '7-9' | '10+'

export const matchesAge = (st: Story, age: StoryAge) => {
  if (age === 'all') return true
  const [lo, hi] = age === '4-6' ? [4, 6] : age === '7-9' ? [7, 9] : [10, 99]
  return st.ages[0] <= hi && st.ages[1] >= lo
}

export const ar = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])
export const minutesLabel = (m: number) => `${ar(m)} ${m >= 3 && m <= 10 ? 'دقائق' : 'دقيقة'}`
export const agesLabel = (st: Story) => `${ar(st.ages[0])} - ${ar(st.ages[1])} سنوات`

// ٠:٣٦ للأناشيد القصيرة، و"٧ دقائق" للحاجات الطويلة
// ‎الرقم معزول باتجاه شمال→يمين علشان ميتقلبش جوه الكلام العربي
export const clock = (s: number) => `\u2066${ar(Math.floor(s / 60))}:${ar(Math.floor(s % 60)).padStart(2, '٠')}\u2069`
export const durationLabel = (s: number) => (s < 120 ? clock(s) : minutesLabel(Math.round(s / 60)))

// لينك أي حاجة في Fun (الأناشيد بتشتغل على طول)
export const funItemLink = (it: { section: string; slug: string }) =>
  it.section === 'songs' ? `/fun/songs?play=${it.slug}` : it.section === 'cartoons' ? `/fun/cartoons/${it.slug}` : `/fun/${it.section}?item=${it.slug}`

// بحث عربي: من غير فرق بين أ إ آ ا، ولا ة ه، ولا ى ي
export const norm = (s: string) => s.trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
