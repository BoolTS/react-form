import type { FocusEvent, Ref } from "react";
import type { TFieldElement, TFieldValidation } from "./@common.js";
type TProps<TElement extends TFieldElement> = {
    ref?: Ref<TElement>;
    validation?: TFieldValidation;
    controlledValue: unknown;
    reportsPassing: boolean;
    readValue: (element: TElement) => unknown;
    onFocus?: (event: FocusEvent<TElement>) => void;
    onBlur?: (event: FocusEvent<TElement>) => void;
};
/**
 * Registers a field in the metadata store while it is mounted, and validates it
 * on submit and on the events named in `validation.behaviors`.
 * @param props The `ref` and `validation` props of the field, plus how to read its value:
 * `controlledValue` is the prop React controls the field with, `undefined` when
 * uncontrolled; `readValue` returns the value to validate; `reportsPassing`
 * also hands passing results to `callback`.
 * @returns The ref and the event handlers to put on the element.
 */
export declare const useFieldValidation: <TElement extends TFieldElement>({ ref, validation: { rules, prevent, delayInMs, behaviors, deps, callback }, controlledValue, reportsPassing, readValue, onFocus, onBlur }: TProps<TElement>) => {
    elementRef: import("react").RefObject<TElement | null>;
    handleChange: () => void;
    handleFocus: (event: FocusEvent<TElement>) => Promise<void>;
    handleBlur: (event: FocusEvent<TElement>) => Promise<void>;
};
export {};
