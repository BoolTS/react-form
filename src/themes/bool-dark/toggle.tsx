import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    toggleKnobSizeClasses,
    toggleTrackSizeClasses
} from "@root/themes/shared/sizeClasses";
import { useState } from "react";

type TProps = {
    size?: "small" | "medium" | "large";
    name?: string;
    form?: string;
    label?: string;
    value?: boolean;
    id?: string;
    onChange?: (payload: { value: boolean }) => void;
};

/**
 * Switch backed by a checkbox. It keeps its own state when `value` is not given.
 * @param props Props of the checkbox, with `onChange` receiving the new value.
 * @returns The switch.
 */
export const Toggle = ({
    size = "medium",
    value,
    onChange,
    ...rootProps
}: TProps) => {
    const [ownValue, setOwnValue] = useState<boolean>(false);
    const isChecked = value ?? ownValue;

    return (
        <div className="block">
            <label
                className={macroJoin([
                    "block",
                    "w-fit",
                    "relative",
                    "cursor-pointer",
                    "select-none",
                    "rounded-full",
                    "hover:brightness-110",
                    "transition",
                    "duration-200",
                    "ease-out",
                    "has-focus-visible:shadow-[0_0_0_3px]",
                    "has-focus-visible:shadow-secondary/50"
                ])}>
                <input
                    type="checkbox"
                    className="sr-only"
                    checked={isChecked}
                    onChange={(e) => {
                        setOwnValue(e.target.checked);
                        onChange?.({ value: e.target.checked });
                    }}
                    {...rootProps}
                />
                <div
                    className={classJoiner([
                        "block",
                        "rounded-full",
                        "transition-colors",
                        "duration-300",
                        "ease-in-out",
                        isChecked ? "bg-primary" : "bg-temporary",
                        ...toggleTrackSizeClasses[size]
                    ])}></div>
                <div
                    className={classJoiner(
                        [
                            ...(isChecked ? [] : ["translate-x-0!"]),
                            ...toggleKnobSizeClasses[size]
                        ],
                        macroJoin([
                            "absolute",
                            "left-0.5",
                            "top-0.5",
                            "bg-white",
                            "rounded-full",
                            "transition-transform",
                            "duration-300",
                            "ease-in-out",
                            "transform",
                            "shadow-sm"
                        ])
                    )}></div>
            </label>
        </div>
    );
};
