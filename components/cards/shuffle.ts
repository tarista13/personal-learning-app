/**
 * The order to show `n` items in: shuffled, but the same every time for a given seed
 * (so a card looks the same when you swipe back to it), and never the original order.
 */
export function shuffledOrder(n: number, seed: string): number[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Never leave it unshuffled: rotate by one if it came out in the original order.
  if (n > 1 && order.every((v, i) => v === i)) order.push(order.shift()!);
  return order;
}
