// The skyline and persistent navbar share a DOM reference only while the home page is mounted
export const useHomeWordmark = createSharedComposable(() => shallowRef<HTMLElement | null>(null))
