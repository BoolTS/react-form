import type { TValidationResult } from "@root/core";
import type { ComponentProps, FocusEvent } from "react";

import { Input as CoreInput } from "@root/core";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    checkSizeClasses,
    inputSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { useState } from "react";
import { Popconfirm } from "./popconfirm";

type TProps = ComponentProps<typeof CoreInput> & {
    controlSize?: "small" | "medium" | "large";
    errorDisplay?: "inline" | "tooltip";
    wrapperClassName?: string | Array<string>;
    errorPlacement?:
        | "top"
        | "bottom"
        | "left"
        | "right"
        | "topLeft"
        | "topRight"
        | "bottomLeft"
        | "bottomRight"
        | "leftTop"
        | "leftBottom"
        | "rightTop"
        | "rightBottom";
};

const textFieldClasses = Object.freeze(["w-full", "rounded-lg"]);

export const Input = ({
    controlSize = "medium",
    errorDisplay = "inline",
    errorPlacement = "bottom",
    className = "",
    wrapperClassName = [],
    onBlur,
    onFocus,
    validation: { callback, ...validation } = {},
    ...rootProps
}: TProps) => {
    const [isValid, setIsValid] = useState<boolean>(true);
    const [isTooltipVisible, setIsTooltipVisible] = useState<boolean>(false);
    const [invalidMessage, setInvalidMessage] = useState<string>();

    const onFocusHandler = (e: FocusEvent<HTMLInputElement>) => {
        onFocus?.(e);
        setIsTooltipVisible(false);
    };

    const onBlurHandler = (e: FocusEvent<HTMLInputElement>) => {
        onBlur?.(e);

        if (validation.behaviors?.includes("blur")) {
            setIsTooltipVisible(true);
        }
    };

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

        setIsTooltipVisible(!finalResult);
    };

    return (
        <div
            className={classJoiner(
                [
                    ...(!rootProps.type ||
                    !["checkbox", "radio"].includes(rootProps.type)
                        ? ["w-full", "rounded-lg", "bg-nonary", "border"]
                        : [
                              "w-fit",
                              rootProps.type === "checkbox"
                                  ? "rounded-[0.2rem]"
                                  : "rounded-full",
                              "leading-0",
                              "inline-block",
                              "bg-transparent",
                              "cursor-pointer",
                              ...(!isValid
                                  ? [
                                        "ring-2",
                                        "ring-error",
                                        "focus-within:ring-4"
                                    ]
                                  : [])
                          ]),
                    ...(!isValid
                        ? ["border-error", "focus-within:shadow-error/50"]
                        : [
                              ...(rootProps.disabled
                                  ? []
                                  : [
                                        "hover:not-focus-within:border-temporary"
                                    ]),
                              "border-undenary",
                              "focus-within:border-secondary",
                              "focus-within:shadow-secondary/50"
                          ]),
                    ...[wrapperClassName].flat()
                ],
                macroJoin([
                    "relative",
                    "transition",
                    "duration-200",
                    "ease-out",
                    "focus-within:shadow-[0_0_0_3px]"
                ])
            )}>
            {errorDisplay !== "tooltip" ? (
                <CoreInput
                    {...rootProps}
                    aria-invalid={!isValid || rootProps["aria-invalid"]}
                    className={classJoiner(
                        [
                            ...(!rootProps.type ||
                            !["checkbox", "radio"].includes(rootProps.type)
                                ? [
                                      ...textFieldClasses,
                                      ...inputSizeClasses[controlSize]
                                  ]
                                : [
                                      ...checkSizeClasses[controlSize],
                                      "align-middle",
                                      "border",
                                      "border-undenary",
                                      "cursor-pointer"
                                  ]),
                            className
                        ],
                        macroJoin([
                            "bg-transparent",
                            "text-white",
                            "scheme-dark",
                            "accent-primary",
                            "placeholder:text-senary",
                            "disabled:opacity-60",
                            "transition-all",
                            "outline-none"
                        ])
                    )}
                    validation={{ ...validation, callback: validationCallback }}
                    onBlur={onBlur}
                    onFocus={onFocus}
                />
            ) : (
                <Popconfirm
                    closeOnClickOutside={false}
                    kind="danger"
                    description={invalidMessage}
                    placement={errorPlacement}
                    visible={
                        isValid || !invalidMessage ? false : isTooltipVisible
                    }
                    showFooter={false}
                    showIcon={false}
                    children={
                        <CoreInput
                            {...rootProps}
                            aria-invalid={!isValid || rootProps["aria-invalid"]}
                            className={classJoiner(
                                [
                                    ...(!rootProps.type ||
                                    !["checkbox", "radio"].includes(
                                        rootProps.type
                                    )
                                        ? [
                                              ...textFieldClasses,
                                              ...inputSizeClasses[controlSize]
                                          ]
                                        : [
                                              ...checkSizeClasses[controlSize],
                                              "align-middle",
                                              "border",
                                              "border-undenary",
                                              "cursor-pointer"
                                          ]),
                                    className
                                ],
                                macroJoin([
                                    "bg-transparent",
                                    "text-white",
                                    "scheme-dark",
                                    "accent-primary",
                                    "placeholder:text-senary",
                                    "disabled:opacity-60",
                                    "transition-all",
                                    "outline-none",
                                    "z-20"
                                ])
                            )}
                            validation={{
                                ...validation,
                                callback: validationCallback
                            }}
                            onClick={(e) => e.stopPropagation()}
                            onBlur={onBlurHandler}
                            onFocus={onFocusHandler}
                        />
                    }
                />
            )}

            {errorDisplay === "inline" && !isValid && invalidMessage && (
                <div
                    className={classJoiner(
                        !rootProps.type ||
                            !["checkbox", "radio"].includes(rootProps.type)
                            ? ["left-2.5", "max-w-[calc(100%-1.25rem)]"]
                            : ["left-0", "w-max", "max-w-64", "leading-normal"],
                        macroJoin([
                            "top-[calc(100%+0.35rem)]",
                            "absolute",
                            "cursor-help"
                        ])
                    )}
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
    );
};
