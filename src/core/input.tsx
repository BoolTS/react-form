import type { ComponentProps } from "react";
import type { TFieldValidation } from "./@common";

import { getFormElements } from "./@formElements";
import { useFieldValidation } from "./@useFieldValidation";

type TProps = ComponentProps<"input"> & {
    validation?: TFieldValidation;
};

/**
 * Finds the selected radio button of the group an input belongs to.
 * @param element A radio button.
 * @returns The selected one, or `undefined` when there is none.
 */
const findCheckedRadio = (element: HTMLInputElement) => {
    if (element.checked || !element.name) {
        return element.checked ? element : undefined;
    }

    const candidates = element.form
        ? getFormElements(element.form)
        : Array.from(element.ownerDocument.getElementsByName(element.name));

    return candidates.find(
        (candidate): candidate is HTMLInputElement =>
            candidate instanceof HTMLInputElement &&
            candidate.type === "radio" &&
            candidate.name === element.name &&
            candidate.form === element.form &&
            candidate.checked
    );
};

/**
 * Reads the value to validate, following what the browser would submit: `null`
 * for an unchecked checkbox, a radio group without a selection or an empty file
 * input. The `value` prop is preferred, because it keeps its type.
 * @param element The input element.
 * @param value The `value` prop.
 * @returns The value to validate.
 */
const readInputValue = (element: HTMLInputElement, value: unknown) => {
    switch (element.type) {
        case "checkbox":
            return element.checked ? (value ?? element.value) : null;

        case "radio": {
            const checkedRadio = findCheckedRadio(element);

            return checkedRadio === element
                ? (value ?? element.value)
                : (checkedRadio?.value ?? null);
        }

        case "file":
            return element.files?.length ? element.files : null;

        default:
            return value ?? (element.value || (value === null ? null : ""));
    }
};

/**
 * Native input that takes part in the validation of the form it belongs to.
 * @param props Native input props and the `validation` options.
 * @returns The input element.
 */
export const Input = ({
    ref,
    validation,
    value,
    onChange,
    onFocus,
    onBlur,
    ...rootProps
}: TProps) => {
    const isCheckable =
        rootProps.type === "checkbox" || rootProps.type === "radio";
    const { elementRef, handleChange, handleFocus, handleBlur } =
        useFieldValidation<HTMLInputElement>({
            ref,
            validation,
            controlledValue: isCheckable ? rootProps.checked : value,
            reportsPassing: true,
            readValue: (element) => readInputValue(element, value),
            onFocus,
            onBlur
        });

    return (
        <input
            {...rootProps}
            ref={elementRef}
            value={value}
            onChange={(event) => {
                onChange?.(event);
                handleChange();
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
        />
    );
};
