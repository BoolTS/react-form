import type { ComponentProps } from "react";
import { TextArea as CoreTextArea } from "../../core/index.js";
type TProps = ComponentProps<typeof CoreTextArea> & {
    controlSize?: "small" | "medium" | "large";
    errorDisplay?: "inline" | "tooltip";
};
export declare const TextArea: ({ controlSize, errorDisplay, className, onBlur, validation: { callback, ...validation }, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
