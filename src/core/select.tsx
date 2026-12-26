import type { ComponentProps } from "react";
import type { TFieldValidation } from "./@common";

import { useFieldValidation } from "./@useFieldValidation";

type TProps = ComponentProps<"select"> & {
    validation?: TFieldValidation;
};

/**
 * Native select that takes part in the validation of the form it belongs to.
 * @param props Native select props and the `validation` options.
 * @returns The select element.
 */
export const Select = ({
    ref,
    validation,
    value,
    onChange,
    onFocus,
    onBlur,
    ...rootProps
}: TProps) => {
    const { elementRef, handleChange, handleFocus, handleBlur } =
        useFieldValidation<HTMLSelectElement>({
            ref,
            validation,
            controlledValue: value,
            reportsPassing: false,
            readValue: (element) =>
                value ??
                (element.multiple
                    ? Array.from(
                          element.selectedOptions,
                          (option) => option.value
                      )
                    : element.value),
            onFocus,
            onBlur
        });

    return (
        <select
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
