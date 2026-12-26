import type { TValidationResult } from "@root/core";
import type { ComponentProps, FocusEvent } from "react";

import { Select as CoreSelect } from "@root/core";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    selectSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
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
    "outline-none",
    "transition-all"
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
                    ? ["border-error", "focus-within:shadow-error/40"]
                    : ["border-slate-300", "focus-within:shadow-blue-500"],
                macroJoin([
                    "bg-white",
                    "focus-within:[&>span]:text-slate-700",
                    "relative",
                    "transition-all",
                    "outline-none",
                    "border",
                    "focus-within:shadow-[0_0_0_2px]",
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
                                "bg-slate-50",
                                "text-slate-900",
                                "scheme-light",
                                "disabled:bg-slate-100",
                                "disabled:text-slate-600",
                                "disabled:opacity-90",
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
                        className={classJoiner(
                            textSizeClasses[controlSize],
                            macroJoin([
                                "absolute",
                                "right-3",
                                "top-1/2",
                                "-translate-y-1/2",
                                "pointer-events-none",
                                "text-slate-500",
                                "transition-all",
                                "select-none"
                            ])
                        )}
                        children={"▼"}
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
                                "bg-slate-50",
                                "text-slate-900",
                                "scheme-light",
                                "disabled:bg-slate-100",
                                "disabled:text-slate-600",
                                "disabled:opacity-90"
                            ])
                        )}
                        validation={{
                            ...validation,
                            callback: validationCallback
                        }}
                    />
                    <span
                        className={classJoiner(
                            textSizeClasses[controlSize],
                            macroJoin([
                                "absolute",
                                "right-3",
                                "top-1/2",
                                "-translate-y-1/2",
                                "pointer-events-none",
                                "text-slate-500",
                                "transition-all",
                                "select-none"
                            ])
                        )}
                        children="▼"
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
                            macroJoin(["text-error", "text-nowrap", "truncate"])
                        )}
                        children={invalidMessage}
                    />
                </div>
            )}
        </div>
    );
};
