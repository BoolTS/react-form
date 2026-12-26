import type { ComponentProps } from "react";
import type { TFieldValidation } from "./@common";

import { useFieldValidation } from "./@useFieldValidation";

type TProps = ComponentProps<"textarea"> & {
    validation?: TFieldValidation;
};

/**
 * Native textarea that takes part in the validation of the form it belongs to.
 * @param props Native textarea props and the `validation` options.
 * @returns The textarea element.
 */
export const TextArea = ({
    ref,
    validation,
    value,
    onChange,
    onFocus,
    onBlur,
    ...rootProps
}: TProps) => {
    const { elementRef, handleChange, handleFocus, handleBlur } =
        useFieldValidation<HTMLTextAreaElement>({
            ref,
            validation,
            controlledValue: value,
            reportsPassing: false,
            readValue: (element) => value ?? element.value,
            onFocus,
            onBlur
        });

    return (
        <textarea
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
