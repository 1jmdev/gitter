const SIMULATED_DELAY = 120

export async function simulateDelay<T>(data: T): Promise<T> {
    await new Promise((resolve) =>
        setTimeout(resolve, SIMULATED_DELAY + Math.random() * 80),
    )
    return data
}

export function paginate<T>(
    items: T[],
    page = 1,
    perPage = 20,
): { items: T[]; total: number; hasMore: boolean } {
    const start = (page - 1) * perPage
    const sliced = items.slice(start, start + perPage)
    return {
        items: sliced,
        total: items.length,
        hasMore: start + perPage < items.length,
    }
}
