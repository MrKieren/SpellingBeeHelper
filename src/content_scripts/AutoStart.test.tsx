import { act, fireEvent, render, screen } from "@testing-library/react"
import AutoStart from "./AutoStart"
import { GLOBAL_SETTING_SKIP_WELCOME_SCREEN, getSetting, handleSettingToggle } from "./Settings"

const LABEL = "Skip this screen in the future"

const WELCOME_HTML = `
    <div class="pz-moment pz-moment__welcome">
        <div class="_momentButtonGroup_abc">
            <div class="_momentButtonsWrapper_abc">
                <button class="pz-moment__button primary default">Continue</button>
            </div>
        </div>
    </div>`

const showWelcomeScreen = () => {
    const onContinue = jest.fn()
    const game = document.getElementById("js-hook-pz-moment__game")!
    const wrapper = document.createElement("div")
    wrapper.innerHTML = WELCOME_HTML
    wrapper.querySelector("button")!.addEventListener("click", () => {
        onContinue();
        (wrapper.firstElementChild as HTMLElement).style.visibility = "hidden"
    })
    game.appendChild(wrapper)
    return onContinue
}

describe("AutoStart welcome screen", () => {
    beforeEach(() => {
        localStorage.clear()
        document.body.innerHTML = `<div id="js-hook-pz-moment__game"></div>`
    })

    it("skips a screen that appears later when the setting is on", async () => {
        handleSettingToggle(true, GLOBAL_SETTING_SKIP_WELCOME_SCREEN)
        render(<AutoStart />)
        let onContinue: jest.Mock
        await act(async () => { onContinue = showWelcomeScreen() })
        expect(onContinue!).toHaveBeenCalledTimes(1)
    })

    it("skips a screen that is already showing when the setting is on", () => {
        handleSettingToggle(true, GLOBAL_SETTING_SKIP_WELCOME_SCREEN)
        const onContinue = showWelcomeScreen()
        render(<AutoStart />)
        expect(onContinue).toHaveBeenCalledTimes(1)
    })

    it("offers the option, without skipping, when the setting is off", async () => {
        render(<AutoStart />)
        let onContinue: jest.Mock
        await act(async () => { onContinue = showWelcomeScreen() })
        expect(screen.getAllByText(LABEL)).toHaveLength(1)
        expect(onContinue!).not.toHaveBeenCalled()
    })

    it.each([
        ["label", () => screen.getByText(LABEL)],
        ["box", () => document.querySelector(".checkmark")!],
    ])("saves the setting when the %s is clicked", async (_name, getTarget) => {
        render(<AutoStart />)
        await act(async () => { showWelcomeScreen() })
        fireEvent.click(getTarget())
        expect(getSetting(GLOBAL_SETTING_SKIP_WELCOME_SCREEN, false)).toBe(true)
        expect(screen.getByRole("checkbox")).toBeChecked()
        fireEvent.click(getTarget())
        expect(getSetting(GLOBAL_SETTING_SKIP_WELCOME_SCREEN, false)).toBe(false)
    })
})
