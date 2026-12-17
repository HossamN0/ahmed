import { lazy, type ComponentType } from 'react'

const loaders: (() => Promise<unknown>)[] = []
export function page<T extends ComponentType>(load: () => Promise<{ default: T }>) {
  loaders.push(load)
  return lazy(load)
}
// بعد ما الموقع يفتح والمتصفح يرتاح، بنجهّز باقي الصفحات في الخلفية
// فالتنقل بينها بيبقى فوري من غير شاشة تحميل
export function prefetchPages() {
  const run = () => loaders.forEach((l) => l().catch(() => {}))
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 4000 })
  else setTimeout(run, 2500)
}
