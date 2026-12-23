import { useEffect } from "react"
import {
    GLOBAL_SETTING_SKIP_CONGRATS_SCREEN,
    GLOBAL_SETTING_SKIP_WELCOME_SCREEN,
    getSetting,
    handleSettingToggle
} from "./Settings"
import { render } from "react-dom"
import CheckBox from "./controls/CheckBox"

const GAME_MOMENTS = "js-hook-pz-moment__game"

const WELCOME_SCREEN = ".pz-moment__welcome"
const CONGRATS_SCREEN = ".pz-moment__congrats"

const MOMENT_BUTTONS = ".pz-moment__button.primary.default"
const MOMENT_CLOSE_TEXT = ".pz-moment__close_text"

const SKIP_WELCOME_SECTION = "sbh-skip-welcome"
const SKIP_CONGRATS_SECTION = "sbh-skip-congrats"

const isScreenVisible = (className: string): boolean => {
    const el = document.querySelector(className) as HTMLElement | null
    if (!el) return false
    
    return getComputedStyle(el).visibility !== "hidden"
}

const closeWelcomeScreen = () => {
    if (!isScreenVisible(WELCOME_SCREEN)) {
        return
    }

    const welcomeEl = document.querySelector(WELCOME_SCREEN) as HTMLElement
    const momentButton = welcomeEl.querySelector(MOMENT_BUTTONS) as HTMLButtonElement | null
    if (momentButton) momentButton.click()
}

const closeCongratsScreen = () => {
    if (!isScreenVisible(CONGRATS_SCREEN)) {
        return
    }

    const momentButtons =
        document.querySelector(MOMENT_CLOSE_TEXT) as HTMLButtonElement
    momentButtons?.click()

    const closeButton = document.querySelector('[aria-label="Close"]') as HTMLButtonElement
    closeButton?.click()
}

const getWelcomeButtonArea = (): Element | null => {
    // The wrappers on this screen have generated class names, so find the area from the button.
    // Go up past the button's own wrapper, as the page adds more buttons to that later.
    const buttonsWrapper = document.querySelector(`${WELCOME_SCREEN} ${MOMENT_BUTTONS}`)?.parentElement
    return buttonsWrapper?.parentElement ?? null
}

const getCongratsButtonArea = (): Element | null => {
    return document.querySelector(`${CONGRATS_SCREEN} .pz-moment__content`)
}

const addButtonArea = (buttonWrapper: Element | null, id: string): HTMLDivElement | null => {
    if (!buttonWrapper) return null
 
    const existing = document.getElementById(id)
    if (existing) return existing as HTMLDivElement
 
    const container = document.createElement("div")
    container.id = id
    container.classList.add(id)
    buttonWrapper.appendChild(container)
    return container
}

const addAutoSkipWelcomeScreenOption = () => {
    if (!isScreenVisible(WELCOME_SCREEN)) {
        return
    }

    const container = addButtonArea(getWelcomeButtonArea(), SKIP_WELCOME_SECTION)
    if (!container) return

    render(
        <CheckBox
            label="Skip this screen in the future"
            initialValue={getSetting(GLOBAL_SETTING_SKIP_WELCOME_SCREEN, false)}
            onChange={handleSettingToggle}
            tag={GLOBAL_SETTING_SKIP_WELCOME_SCREEN} />,
        container
    )
}

const addAutoSkipCongratsScreenOption = () => {
    if (!isScreenVisible(CONGRATS_SCREEN)) {
        return
    }

    const container = addButtonArea(getCongratsButtonArea(), SKIP_CONGRATS_SECTION)
    if (!container) return

    render(
        <CheckBox
            label="Skip this screen in the future"
            initialValue={getSetting(GLOBAL_SETTING_SKIP_CONGRATS_SCREEN, false)}
            onChange={handleSettingToggle}
            tag={GLOBAL_SETTING_SKIP_CONGRATS_SCREEN} />,
        container
    )
}

const AutoStart = () => {
    useEffect(() => {
        const gameMoments = document.getElementById(GAME_MOMENTS)
        if (!gameMoments) {
            console.log("Failed to find game moment section.")
            return
        }

        const updateScreens = () => {
            if (getSetting(GLOBAL_SETTING_SKIP_WELCOME_SCREEN, false)) {
                closeWelcomeScreen()
            } else {
                addAutoSkipWelcomeScreenOption()
            }

            if (getSetting(GLOBAL_SETTING_SKIP_CONGRATS_SCREEN, false)) {
                closeCongratsScreen()
            } else {
                addAutoSkipCongratsScreenOption()
            }
        }

        const observer = new MutationObserver(updateScreens)

        const observerConfig = {
            attributes: true,
            childList: true,
            subtree: true,
        }

        observer.observe(gameMoments, observerConfig)

        // A screen may already be showing, in which case nothing will change to trigger the observer.
        updateScreens()

        return () => {
            observer.disconnect()
        }
    }, [])

    return null // No UI.
}

export default AutoStart