/**
 * Waits for as long as it takes, as elements may only appear once the player
 * has moved on from another screen.
 */
export function waitForElement(className: string): Promise<Element> {
    return new Promise((resolve) => {
        const existing = document.getElementsByClassName(className)
        if (existing.length === 1) {
            resolve(existing[0])
            return
        }

        const observer = new MutationObserver(() => {
            const el = document.getElementsByClassName(className)
            if (el.length === 1) {
                observer.disconnect()
                resolve(el[0])
            }
        })

        observer.observe(document.body, {
            childList: true,
            subtree: true,
        })
    })
}