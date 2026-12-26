import type { TSize } from "@root/themes/shared/sizeClasses";
import type { ComponentProps } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    cardContentSizeClasses,
    cardFooterSizeClasses,
    cardHeaderSizeClasses,
    cardSizeClasses,
    panelTitleSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { createContext, useContext } from "react";

const CardSizeContext = createContext<TSize>("medium");

/**
 * Surface that groups content. Its parts follow its size.
 * @param props Props of the native element.
 * @param props.size Spacing of the card and text size of its heading.
 * @param props.className Additional classes.
 * @returns The card.
 */
export const Card = ({
    size = "medium",
    className = "",
    ...props
}: ComponentProps<"div"> & { size?: TSize }) => {
    return (
        <CardSizeContext value={size}>
            <div
                className={classJoiner(
                    [...cardSizeClasses[size], className],
                    macroJoin([
                        "border-quaternary",
                        "bg-octonary",
                        "text-septenary",
                        "flex",
                        "flex-col",
                        "rounded-xl",
                        "border",
                        "transition-colors",
                        "duration-200",
                        "ease-out"
                    ])
                )}
                {...props}
            />
        </CardSizeContext>
    );
};

export const CardHeader = ({
    className = "",
    ...props
}: ComponentProps<"div">) => {
    const size = useContext(CardSizeContext);

    return (
        <div
            className={classJoiner(
                [...cardHeaderSizeClasses[size], className],
                macroJoin([
                    "@container/card-header",
                    "grid",
                    "auto-rows-min",
                    "grid-rows-[auto_auto]",
                    "items-start",
                    "gap-1.5",
                    "has-data-[slot=card-action]:grid-cols-[1fr_auto]"
                ])
            )}
            {...props}
        />
    );
};

export const CardTitle = ({
    className = "",
    ...props
}: ComponentProps<"div">) => {
    const size = useContext(CardSizeContext);

    return (
        <h4
            className={classJoiner(
                [...panelTitleSizeClasses[size], className],
                "font-heading leading-[1.2] font-medium text-white"
            )}
            {...props}
        />
    );
};

export const CardDescription = ({
    className = "",
    ...props
}: ComponentProps<"div">) => {
    const size = useContext(CardSizeContext);

    return (
        <p
            className={classJoiner(
                [...textSizeClasses[size], className],
                "text-tertiary"
            )}
            {...props}
        />
    );
};

export const CardAction = ({
    className = "",
    ...props
}: ComponentProps<"div">) => {
    return (
        <div
            className={classJoiner(
                className,
                macroJoin([
                    "col-start-2",
                    "row-span-2",
                    "row-start-1",
                    "self-start",
                    "justify-self-end"
                ])
            )}
            {...props}
        />
    );
};

export const CardContent = ({
    className = "",
    ...props
}: ComponentProps<"div">) => {
    const size = useContext(CardSizeContext);

    return (
        <div
            className={classJoiner([
                ...cardContentSizeClasses[size],
                className
            ])}
            {...props}
        />
    );
};

export const CardFooter = ({
    className = "",
    ...props
}: ComponentProps<"div">) => {
    const size = useContext(CardSizeContext);

    return (
        <div
            className={classJoiner(
                [...cardFooterSizeClasses[size], className],
                macroJoin(["flex", "items-center"])
            )}
            {...props}
        />
    );
};
