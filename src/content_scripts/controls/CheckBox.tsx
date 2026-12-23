import { useEffect, useState } from "react"

type Props = {
    label: string,
    initialValue: boolean,
    onChange: (isToggled: boolean, tag: any) => void,
    tag?: any
}

const CheckBox: React.FC<Props> = ({ label, initialValue, onChange, tag }) => {
    const [isToggled, setIsToggled] = useState(initialValue)

    const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
        setIsToggled(event.target.checked)
    }

    useEffect(() => {
        onChange(isToggled, tag)
    }, [isToggled, tag, onChange])

    return (
        <label className="sbh-check-box">
            <input type="checkbox" checked={isToggled} onChange={handleToggle} />
            <span className="checkmark"></span>
            {label}
        </label>
    )
}

export default CheckBox