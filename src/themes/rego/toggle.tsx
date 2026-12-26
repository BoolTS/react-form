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
                    "has-focus-visible:outline-2",
                    "has-focus-visible:outline-offset-2",
                    "has-focus-visible:outline-blue-600"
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
                        isChecked ? "bg-blue-600" : "bg-slate-500",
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
                            "shadow-sm",
                            "group-hover:scale-110"
                        ])
                    )}></div>
            </label>
        </div>
    );
};
