import type { ComponentProps } from "react";
import { Select as CoreSelect } from "../../core/index.js";
type TProps = ComponentProps<typeof CoreSelect> & {
    controlSize?: "small" | "medium" | "large";
    errorDisplay?: "inline" | "tooltip";
};
export declare const Select: ({ controlSize, errorDisplay, className, onBlur, validation: { callback, ...validation }, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
