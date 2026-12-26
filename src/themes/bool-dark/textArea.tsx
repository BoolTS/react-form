import type { TValidationResult } from "@root/core";
import type { ComponentProps, FocusEvent } from "react";

import { TextArea as CoreTextArea } from "@root/core";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    textAreaSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { useState } from "react";
import { Popconfirm } from "./popconfirm";

type TProps = ComponentProps<typeof CoreTextArea> & {
    controlSize?: "small" | "medium" | "large";
    errorDisplay?: "inline" | "tooltip";
};

export const TextArea = ({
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

    const onBlurHandler = (e: FocusEvent<HTMLTextAreaElement>) => {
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
    };

    return (
        <div
            className={classJoiner(
                !isValid
                    ? ["border-error", "has-focus-visible:outline-error"]
                    : [
                          "border-undenary",
                          "has-focus-visible:outline-secondary"
                      ],
                macroJoin([
                    "relative",
                    "transition-colors",
                    "border",
                    "has-focus-visible:outline-2",
                    "has-focus-visible:outline-offset-2",
                    "cursor-pointer",
                    "w-full",
                    "rounded-lg",
                    "bg-nonary"
                ])
            )}>
            {errorDisplay !== "tooltip" ? (
                <CoreTextArea
                    {...rootProps}
                    aria-invalid={!isValid || rootProps["aria-invalid"]}
                    className={classJoiner(
                        [...textAreaSizeClasses[controlSize], className],
                        macroJoin([
                            "bg-transparent",
                            "text-white",
                            "scheme-dark",
                            "placeholder:text-senary",
                            "disabled:opacity-60",
                            "transition-all",
                            "outline-none",
                            "w-full",
                            "h-full",
                            "rounded-lg",
                            "block"
                        ])
                    )}
                    validation={{ ...validation, callback: validationCallback }}
                    onBlur={onBlurHandler}
                />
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
                    <CoreTextArea
                        {...rootProps}
                        aria-invalid={!isValid || rootProps["aria-invalid"]}
                        className={classJoiner(
                            [...textAreaSizeClasses[controlSize], className],
                            macroJoin([
                                "bg-transparent",
                                "text-white",
                                "scheme-dark",
                                "placeholder:text-senary",
                                "disabled:opacity-60",
                                "transition-all",
                                "outline-none",
                                "w-full",
                                "h-full",
                                "rounded-lg",
                                "block"
                            ])
                        )}
                        validation={{
                            ...validation,
                            callback: validationCallback
                        }}
                        onBlur={onBlurHandler}
                    />
                </Popconfirm>
            )}

            {errorDisplay === "inline" && (!isValid || invalidMessage) && (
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
