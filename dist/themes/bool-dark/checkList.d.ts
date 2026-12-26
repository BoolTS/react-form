import type { ComponentProps, JSX, ReactNode } from "react";
import { Input as CoreInput } from "../../core/index.js";
type TProps = {
    controlSize?: "small" | "medium" | "large";
    min?: number;
    max?: number;
    minText?: string;
    maxText?: string;
    values?: Array<string>;
    wrapperClassName?: string | Array<string>;
    optionClassName?: string | Array<string>;
    options?: Array<{
        value: string;
        label: ReactNode;
    }>;
    optionRender?: (payload: {
        index: number;
        value: string;
        label: ReactNode;
        isChecked: boolean;
        toggle: () => void;
    }) => JSX.Element;
    onChange?: (payload: {
        values: Array<string>;
    }) => void;
} & Omit<ComponentProps<typeof CoreInput>, "type" | "children" | "value" | "onChange" | "onInput" | "className" | "min" | "max">;
export declare const CheckList: ({ controlSize, values, options, wrapperClassName, optionClassName, min, max, minText, maxText, disabled, onChange, optionRender, validation: { rules, callback, ...validation }, ...props }: TProps) => JSX.Element;
export {};
