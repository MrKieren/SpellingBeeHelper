import { waitForElement } from "./Utils"

const addElement = (className: string) => {
    const element = document.createElement("div")
    element.className = className
    document.body.appendChild(element)
    return element
}

describe("waitForElement", () => {
    beforeEach(() => {
        jest.useFakeTimers()
        document.body.innerHTML = ""
    })

    afterEach(() => {
        jest.useRealTimers()
    })

    it("resolves with an element that is already on the page", async () => {
        const element = addElement("target")

        await expect(waitForElement("target")).resolves.toBe(element)
    })

    it("resolves with an element that is added a long time later", async () => {
        const result = waitForElement("target")
        jest.advanceTimersByTime(60 * 60 * 1000)

        const element = addElement("target")

        await expect(result).resolves.toBe(element)
    })
})
