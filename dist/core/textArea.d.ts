import type { ComponentProps } from "react";
import type { TFieldValidation } from "./@common.js";
type TProps = ComponentProps<"textarea"> & {
    validation?: TFieldValidation;
};
/**
 * Native textarea that takes part in the validation of the form it belongs to.
 * @param props Native textarea props and the `validation` options.
 * @returns The textarea element.
 */
export declare const TextArea: ({ ref, validation, value, onChange, onFocus, onBlur, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
