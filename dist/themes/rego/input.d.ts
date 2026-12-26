import type { ComponentProps } from "react";
import { Input as CoreInput } from "../../core/index.js";
type TProps = ComponentProps<typeof CoreInput> & {
    controlSize?: "small" | "medium" | "large";
    errorDisplay?: "inline" | "tooltip";
    wrapperClassName?: string | Array<string>;
    errorPlacement?: "top" | "bottom" | "left" | "right" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "leftTop" | "leftBottom" | "rightTop" | "rightBottom";
};
export declare const Input: ({ controlSize, errorDisplay, errorPlacement, className, wrapperClassName, onBlur, onFocus, validation: { callback, ...validation }, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
