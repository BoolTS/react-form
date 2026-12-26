import type { TValidationResult } from "@root/core";
import type { ComponentProps, JSX, ReactNode } from "react";

import { Input as CoreInput } from "@root/core";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    checkIconSizeClasses,
    checkSizeClasses,
    optionSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { Check } from "lucide-react";
import { Fragment, useState } from "react";

type TProps = {
    controlSize?: "small" | "medium" | "large";
    min?: number;
    max?: number;
    minText?: string;
    maxText?: string;
    values?: Array<string>;
    wrapperClassName?: string | Array<string>;
    optionClassName?: string | Array<string>;
    options?: Array<{
        value: string;
        label: ReactNode;
    }>;
    optionRender?: (payload: {
        index: number;
        value: string;
        label: ReactNode;
        isChecked: boolean;
        toggle: () => void;
    }) => JSX.Element;
    onChange?: (payload: { values: Array<string> }) => void;
} & Omit<
    ComponentProps<typeof CoreInput>,
    | "type"
    | "children"
    | "value"
    | "onChange"
    | "onInput"
    | "className"
    | "min"
    | "max"
>;

export const CheckList = ({
    controlSize = "medium",
    values = [],
    options = [],
    wrapperClassName = [],
    optionClassName = [],
    min,
    max,
    minText = `Select at least ${min}`,
    maxText = `Select at most ${max}`,
    disabled = false,
    onChange,
    optionRender,
    validation: { rules = [], callback, ...validation } = {},
    ...props
}: TProps) => {
    const availableValues = options.map(({ value }) => value);
    const [isValid, setIsValid] = useState<boolean>(true);
    const [invalidMessage, setInvalidMessage] = useState<string>();
    const [valuesState, setValuesState] = useState<string[]>(values);
    const [previousValues, setPreviousValues] = useState<string[]>(values);

    if (
        values.length !== previousValues.length ||
        values.some((value, index) => value !== previousValues[index])
    ) {
        setPreviousValues(values);
        setValuesState(values);
    }

    const selectedValues = valuesState.filter((value) =>
        availableValues.includes(value)
    );
    const limitRules = [
        ...(typeof min !== "number"
            ? []
            : [
                  {
                      execute: () => selectedValues.length >= min,
                      message: minText
                  }
              ]),
        ...(typeof max !== "number"
            ? []
            : [
                  {
                      execute: () => selectedValues.length <= max,
                      message: maxText
                  }
              ])
    ];

    const validationCallback = ({
        finalResult,
        results
    }: {
        finalResult: boolean;
        results: TValidationResult[];
    }) => {
        const firstInvalid = finalResult
            ? undefined
            : results.find((result) => !result.result);

        setIsValid(finalResult);
        setInvalidMessage(firstInvalid?.message);
        callback?.({ finalResult, results });
    };

    /**
     * Selects or unselects an option, unless that would newly break `min` or
     * `max`. Moving towards a limit is always possible.
     * @param value Value of the option.
     */
    const toggleValueHandler = (value: string) => {
        if (disabled) {
            return;
        }

        const newValues = selectedValues.includes(value)
            ? selectedValues.filter((currentValue) => currentValue !== value)
            : [...selectedValues, value].filter((currentValue) =>
                  availableValues.includes(currentValue)
              );
        const isShrinking = newValues.length < selectedValues.length;

        if (
            typeof min === "number" &&
            isShrinking &&
            selectedValues.length >= min &&
            newValues.length < min
        ) {
            return;
        }

        if (typeof max === "number" && !isShrinking && newValues.length > max) {
            return;
        }

        setValuesState(newValues);
        onChange?.({ values: newValues });
    };

    const onChangeHandler = () => onChange?.({ values: selectedValues });

    return (
        <Fragment>
            <CoreInput
                {...props}
                disabled={disabled}
                type="text"
                className="sr-only"
                tabIndex={-1}
                aria-invalid={!isValid || undefined}
                onChange={onChangeHandler}
                value={selectedValues.join("|")}
                validation={{
                    ...validation,
                    rules: [...rules, ...limitRules],
                    callback: validationCallback
                }}
            />
            <div
                role="group"
                className={classJoiner(wrapperClassName, "relative")}>
                {options
                    .map(({ value, label }, index) => ({
                        index,
                        value,
                        label,
                        isChecked: selectedValues.includes(value),
                        toggle: () => toggleValueHandler(value)
                    }))
                    .map(
                        optionRender ||
                            (({ value, label, isChecked, toggle }, index) => {
                                return (
                                    <div
                                        key={`${index}-${value}`}
                                        className={classJoiner(
                                            [
                                                ...optionSizeClasses[
                                                    controlSize
                                                ],
                                                ...[optionClassName].flat(),
                                                ...(!isChecked
                                                    ? [
                                                          isValid
                                                              ? "border-undenary"
                                                              : "border-error",
                                                          ...(disabled ||
                                                          !isValid
                                                              ? []
                                                              : [
                                                                    "hover:not-focus-visible:border-temporary"
                                                                ])
                                                      ]
                                                    : [
                                                          isValid
                                                              ? "border-primary"
                                                              : "border-error"
                                                      ])
                                            ],
                                            macroJoin([
                                                "flex",
                                                "flex-nowrap",
                                                "items-center",
                                                "gap-x-2",
                                                "transition",
                                                "duration-200",
                                                "ease-out",
                                                "border",
                                                "rounded-xl",
                                                "cursor-pointer",
                                                "bg-nonary",
                                                "not-aria-disabled:hover:bg-octonary",
                                                "text-septenary",
                                                "outline-hidden",
                                                "focus-visible:shadow-[0_0_0_3px]",
                                                "focus-visible:shadow-secondary/50",
                                                "focus-visible:border-secondary",
                                                "aria-disabled:cursor-not-allowed",
                                                "aria-disabled:opacity-60"
                                            ])
                                        )}
                                        role="checkbox"
                                        aria-checked={isChecked}
                                        aria-disabled={disabled}
                                        tabIndex={disabled ? -1 : 0}
                                        onKeyDown={(event) => {
                                            if (event.key === " ") {
                                                event.preventDefault();
                                                toggle();
                                            }
                                        }}
                                        onClick={toggle}>
                                        <div className="grow-0">
                                            <span
                                                className={classJoiner(
                                                    [
                                                        ...checkSizeClasses[
                                                            controlSize
                                                        ],
                                                        ...(!isChecked
                                                            ? [
                                                                  "border-temporary",
                                                                  "bg-octonary"
                                                              ]
                                                            : [
                                                                  "border-primary",
                                                                  "bg-primary"
                                                              ])
                                                    ],
                                                    macroJoin([
                                                        "flex",
                                                        "justify-center",
                                                        "items-center",
                                                        "rounded-full",
                                                        "border",
                                                        "transition",
                                                        "duration-200",
                                                        "ease-out"
                                                    ])
                                                )}>
                                                <Check
                                                    className={classJoiner(
                                                        [
                                                            ...checkIconSizeClasses[
                                                                controlSize
                                                            ],
                                                            ...(!isChecked
                                                                ? [
                                                                      "opacity-0",
                                                                      "scale-50"
                                                                  ]
                                                                : [
                                                                      "opacity-100",
                                                                      "scale-100"
                                                                  ])
                                                        ],
                                                        macroJoin([
                                                            "transition",
                                                            "duration-200",
                                                            "ease-out",
                                                            "text-white"
                                                        ])
                                                    )}
                                                />
                                            </span>
                                        </div>
                                        <div
                                            className="grow"
                                            children={label}
                                        />
                                    </div>
                                );
                            })
                    )}
                {!isValid && invalidMessage && (
                    <div
                        className={macroJoin([
                            "absolute",
                            "max-w-[calc(100%-1.25rem)]",
                            "top-[calc(100%+0.35rem)]",
                            "left-2.5",
                            "cursor-help"
                        ])}
                        role="alert"
                        title={invalidMessage}>
                        <p
                            className={classJoiner([
                                "animate-fade-in",
                                "text-error",
                                "text-nowrap",
                                "truncate",
                                ...textSizeClasses[controlSize]
                            ])}
                            children={invalidMessage}
                        />
                    </div>
                )}
            </div>
        </Fragment>
    );
};
