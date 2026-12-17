// مين يقدر يتفرج على إيه — مؤقتًا مفيش اشتراك، وهيتربط بالدفع و Supabase في مرحلة الباك إند
export function useSubscription() {
  return { subscribed: false }
}

export const canWatch = (item: { free: boolean }, subscribed: boolean) => item.free || subscribed
