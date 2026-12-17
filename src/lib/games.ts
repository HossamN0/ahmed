// الألعاب: إعدادات كل لعبة + تسجيل النجوم + تحدي اليوم (كله من Supabase)
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ensureSession, mediaUrl, supabase } from './supabase'

export type MemoryConfig = { levels: { cards: string[]; cols: number }[] }
export type PuzzleConfig = { cols: number; rows: number; images: string[] }
export type StarsConfig = { seconds: number; goal: number; stars: string[]; traps: string[] }
export type RaceConfig = { count: number; seconds: number }
export type ColoringConfig = { palette: string[]; pictures: { name: string; regions: string[] }[] }
export type MazeConfig = { levels: string[][] }

export type GameDef =
  | { kind: 'memory'; config: MemoryConfig }
  | { kind: 'puzzle'; config: PuzzleConfig }
  | { kind: 'stars'; config: StarsConfig }
  | { kind: 'race'; config: RaceConfig }
  | { kind: 'coloring'; config: ColoringConfig }
  | { kind: 'maze'; config: MazeConfig }

// إعدادات اللعبة — null لو مقفولة (للمشتركين بس)
async function fetchGame(itemId: string): Promise<GameDef | null> {
  await ensureSession()
  const { data, error } = await supabase.from('fun_games').select('kind, config').eq('item_id', itemId).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  const def = data as unknown as GameDef
  if (def.kind === 'puzzle') def.config = { ...def.config, images: def.config.images.map((p) => mediaUrl(p)!) }
  return def
}
// المفتاح تحت 'scenes' علشان يتحدّث لوحده لما الاشتراك يتغيّر
export const useGame = (itemId: string | undefined, enabled: boolean) =>
  useQuery({ queryKey: ['scenes', 'game', itemId], queryFn: () => fetchGame(itemId!), enabled: !!itemId && enabled })

export type Challenge = { itemId: string; slug: string; title: string; body: string; goal: number; reward: string; stars: number }

async function fetchChallenge(): Promise<Challenge | null> {
  await ensureSession()
  const { data, error } = await supabase.rpc('today_challenge')
  if (error) throw new Error(error.message)
  const c = data?.[0]
  return c ? { itemId: c.item_id, slug: c.slug, title: c.title, body: c.body, goal: c.goal, reward: c.reward, stars: c.stars } : null
}
export const useTodayChallenge = () => useQuery({ queryKey: ['progress', 'challenge'], queryFn: fetchChallenge, staleTime: 60_000 })

// الطفل خلّص لعبة: نسجّل النجوم ونحدّث التحدي والتقدّم
export function useRecordPlay() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ itemId, stars }: { itemId: string; stars: number }) => {
      if (!(await ensureSession())) throw new Error('مفيش حساب')
      const { error } = await supabase.rpc('record_game_play', { p_item: itemId, p_stars: stars })
      if (error) throw new Error(error.message)
    },
    onMutate: ({ itemId, stars }) => {
      // التحدي يتملا على طول من غير ما نستنى السيرفر
      qc.setQueryData<Challenge | null>(['progress', 'challenge'], (c) => (c && c.itemId === itemId ? { ...c, stars: Math.min(c.goal, c.stars + stars) } : c))
    },
    onError: (err) => console.warn('تعذّر حفظ اللعبة:', err),
    onSettled: () => qc.invalidateQueries({ queryKey: ['progress'] }),
  })
}

// خلط عشوائي
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
