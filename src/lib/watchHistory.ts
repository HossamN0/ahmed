// "أكمل المشاهدة": آخر حلقة ومشهد وقف عندهم الطفل في كل مسلسل (جدول watch_history)
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ensureSession, mediaUrl, supabase } from './supabase'

export type WatchEntry = { itemId: string; slug: string; section: string; title: string; image: string; episode: number; scene: number; total: number }

async function fetchHistory(): Promise<WatchEntry[]> {
  if (!(await ensureSession())) return []
  const { data, error } = await supabase
    .from('watch_history')
    .select('item_id, episode, scene, total, fun_items(slug, section, title, image)')
    .order('updated_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data.flatMap((r) =>
    r.fun_items
      ? [{ itemId: r.item_id, slug: r.fun_items.slug, section: r.fun_items.section, title: r.fun_items.title, image: mediaUrl(r.fun_items.image)!, episode: r.episode, scene: r.scene, total: r.total }]
      : [],
  )
}

export const useWatchHistory = () => useQuery({ queryKey: ['progress', 'watch'], queryFn: fetchHistory, staleTime: 30_000 })

export function useSaveWatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (v: { itemId: string; episode: number; scene: number; total: number }) => {
      if (!(await ensureSession())) return
      const { error } = await supabase
        .from('watch_history')
        .upsert({ item_id: v.itemId, episode: v.episode, scene: v.scene, total: v.total, updated_at: new Date().toISOString() }, { onConflict: 'user_id,child_id,item_id' })
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress', 'watch'] }),
    onError: (e) => console.warn('تعذّر حفظ مكان المشاهدة:', e),
  })
}

// المسلسل خلص: نشيله من "أكمل المشاهدة"
export function useClearWatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (itemId: string) => {
      const { error } = await supabase.from('watch_history').delete().eq('item_id', itemId)
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress', 'watch'] }),
  })
}
