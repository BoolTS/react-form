import type { TValidationResult } from "@root/core";
import type { ComponentProps, FocusEvent } from "react";

import { Select as CoreSelect } from "@root/core";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    iconSizeClasses,
    selectSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { ChevronDown } from "lucide-react";
import { Fragment, useState } from "react";
import { Popconfirm } from "./popconfirm";

type TProps = ComponentProps<typeof CoreSelect> & {
    controlSize?: "small" | "medium" | "large";
    errorDisplay?: "inline" | "tooltip";
};

const fieldClasses = Object.freeze([
    "w-full",
    "cursor-pointer",
    "rounded-lg",
    "outline-none"
]);

export const Select = ({
    controlSize = "medium",
    errorDisplay = "inline",
    className = "",
    onBlur,
    validation: { callback, ...validation } = {},
    ...rootProps
}: TProps) => {
    const [isValid, setIsValid] = useState<boolean>(true);
    const [isTooltipOpen, setIsTooltipOpen] = useState<boolean>(false);
    const [invalidMessage, setInvalidMessage] = useState<string>();

    const onBlurHandler = (e: FocusEvent<HTMLSelectElement>) => {
        onBlur?.(e);

        if (errorDisplay === "tooltip") {
            setIsTooltipOpen(false);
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

        if (errorDisplay === "tooltip") {
            setIsTooltipOpen(!finalResult);
        }
    };

    return (
        <div
            className={classJoiner(
                !isValid
                    ? ["border-error", "focus-within:shadow-error/50"]
                    : [
                          ...(rootProps.disabled
                              ? []
                              : ["hover:not-focus-within:border-temporary"]),
                          "border-undenary",
                          "focus-within:border-secondary",
                          "focus-within:shadow-secondary/50"
                      ],
                macroJoin([
                    "bg-nonary",
                    "focus-within:[&>span]:text-white",
                    "relative",
                    "transition",
                    "duration-200",
                    "ease-out",
                    "border",
                    "focus-within:shadow-[0_0_0_3px]",
                    "cursor-pointer",
                    "w-full",
                    "rounded-lg",
                    "focus-within:[&>span]:rotate-180"
                ])
            )}>
            {errorDisplay !== "tooltip" ? (
                <Fragment>
                    <CoreSelect
                        {...rootProps}
                        aria-invalid={!isValid || rootProps["aria-invalid"]}
                        className={classJoiner(
                            [
                                ...fieldClasses,
                                ...selectSizeClasses[controlSize],
                                className
                            ],
                            macroJoin([
                                "bg-transparent",
                                "text-white",
                                "scheme-dark",
                                "disabled:opacity-60",
                                "appearance-none"
                            ])
                        )}
                        validation={{
                            ...validation,
                            callback: validationCallback
                        }}
                        onBlur={onBlurHandler}
                    />
                    <span
                        className={macroJoin([
                            "absolute",
                            "right-2.5",
                            "top-1/2",
                            "-translate-y-1/2",
                            "pointer-events-none",
                            "text-tertiary",
                            "transition-all",
                            "select-none"
                        ])}
                        children={
                            <ChevronDown
                                className={classJoiner(
                                    iconSizeClasses[controlSize]
                                )}
                            />
                        }
                    />
                </Fragment>
            ) : (
                <Popconfirm
                    closeOnClickOutside={false}
                    kind="danger"
                    description={invalidMessage}
                    placement="top"
                    visible={
                        !isTooltipOpen || isValid || !invalidMessage
                            ? false
                            : true
                    }
                    showFooter={false}
                    showIcon={false}>
                    <CoreSelect
                        {...rootProps}
                        aria-invalid={!isValid || rootProps["aria-invalid"]}
                        onBlur={onBlurHandler}
                        className={classJoiner(
                            [
                                ...fieldClasses,
                                ...selectSizeClasses[controlSize],
                                className
                            ],
                            macroJoin([
                                "appearance-none",
                                "bg-transparent",
                                "text-white",
                                "scheme-dark",
                                "disabled:opacity-60"
                            ])
                        )}
                        validation={{
                            ...validation,
                            callback: validationCallback
                        }}
                    />
                    <span
                        className={macroJoin([
                            "absolute",
                            "right-2.5",
                            "top-1/2",
                            "-translate-y-1/2",
                            "pointer-events-none",
                            "text-tertiary",
                            "transition-all",
                            "select-none"
                        ])}
                        children={
                            <ChevronDown
                                className={classJoiner(
                                    iconSizeClasses[controlSize]
                                )}
                            />
                        }
                    />
                </Popconfirm>
            )}

            {errorDisplay === "inline" && !isValid && invalidMessage && (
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
                        className={classJoiner(
                            textSizeClasses[controlSize],
                            macroJoin([
                                "animate-fade-in",
                                "text-error",
                                "text-nowrap",
                                "truncate"
                            ])
                        )}
                        children={invalidMessage}
                    />
                </div>
            )}
        </div>
    );
};
