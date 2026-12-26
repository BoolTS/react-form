import type { ComponentProps, SubmitEvent } from "react";
import type { TValidationResult } from "./@common.js";
type TProps = Omit<ComponentProps<"form">, "onSubmit"> & {
    onSubmit?: (args: {
        event: SubmitEvent<HTMLFormElement>;
        element: HTMLFormElement | null;
    }) => unknown;
    onValidationFailed?: (args: {
        results: Array<TValidationResult>;
    }) => unknown;
};
/**
 * Form that calls `onSubmit` only after every field that belongs to it in the
 * DOM has passed its validations. Fields leave the form when they are removed
 * from the DOM, and can join or leave it through their `form` attribute.
 * @param props Native form props, with `onSubmit` receiving the validated form
 * and `onValidationFailed` receiving the results of a blocked submit.
 * @returns The form element.
 */
export declare const Form: ({ ref, onSubmit, onValidationFailed, ...props }: TProps) => import("react").JSX.Element;
export {};
