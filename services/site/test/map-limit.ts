// Windows has a low ceiling for open files. A scan that maps every file at once exhausts it when another
// scan runs in the same Bun process, so file-reading tests keep only a small number of reads in flight.
export async function mapLimit<T, R>(items: readonly T[], limit: number, map: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++
        results[index] = await map(items[index])
      }
    }),
  )
  return results
}
