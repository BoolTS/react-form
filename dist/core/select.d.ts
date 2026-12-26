import type { ComponentProps } from "react";
import type { TFieldValidation } from "./@common.js";
type TProps = ComponentProps<"select"> & {
    validation?: TFieldValidation;
};
/**
 * Native select that takes part in the validation of the form it belongs to.
 * @param props Native select props and the `validation` options.
 * @returns The select element.
 */
export declare const Select: ({ ref, validation, value, onChange, onFocus, onBlur, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
