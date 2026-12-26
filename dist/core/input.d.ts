import type { ComponentProps } from "react";
import type { TFieldValidation } from "./@common.js";
type TProps = ComponentProps<"input"> & {
    validation?: TFieldValidation;
};
/**
 * Native input that takes part in the validation of the form it belongs to.
 * @param props Native input props and the `validation` options.
 * @returns The input element.
 */
export declare const Input: ({ ref, validation, value, onChange, onFocus, onBlur, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
