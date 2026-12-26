import { useReveal } from "@awesome-reveal/react";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    chevronSizeClasses,
    iconSizeClasses,
    pageSizeClasses
} from "@root/themes/shared/sizeClasses";
import { revealPresets } from "@root/themes/bool-dark/utils/reveals";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";

type TPaginationItem = number | "...";

type TProps = {
    size?: "small" | "medium" | "large";
    locale?: string;
    limit: number;
    currentPage: number;
    totalDocs: number;
    delta?: number;
    previousText?: string;
    nextText?: string;
    onPageChange?: (page: number) => void;
};

const pageButtonClasses = macroJoin([
    "inline-flex",
    "items-center",
    "justify-center",
    "shrink-0",
    "rounded-lg",
    "font-medium",
    "tabular-nums",
    "transition",
    "duration-200",
    "ease-out",
    "enabled:cursor-pointer",
    "enabled:active:scale-[0.97]",
    "disabled:cursor-not-allowed",
    "disabled:opacity-40",
    "outline-hidden",
    "focus-visible:shadow-[0_0_0_3px]",
    "focus-visible:shadow-secondary/50"
]);

const arrowClasses = macroJoin([
    "border",
    "border-undenary",
    "bg-octonary",
    "text-septenary",
    "enabled:hover:border-temporary",
    "enabled:hover:bg-undenary",
    "enabled:hover:text-white"
]);

const pageStateClasses = Object.freeze({
    default: [
        "text-septenary",
        "enabled:hover:bg-undenary",
        "enabled:hover:text-white"
    ],
    current: [
        "bg-quinary",
        "text-white",
        "shadow-sm",
        "enabled:hover:brightness-90"
    ]
});

const getPaginationRange = ({
    currentPage,
    totalPages,
    delta
}: {
    currentPage: number;
    totalPages: number;
    delta: number;
}): TPaginationItem[] => {
    const range: number[] = [];
    const rangeWithDots: TPaginationItem[] = [];
    let l: number | undefined;

    for (let i = 1; i <= totalPages; i++) {
        if (
            i === 1 ||
            i === totalPages ||
            (i >= currentPage - delta && i <= currentPage + delta)
        ) {
            range.push(i);
        }
    }

    for (const i of range) {
        if (l !== undefined) {
            if (i - l === 2) {
                rangeWithDots.push(l + 1);
            } else if (i - l !== 1) {
                rangeWithDots.push("...");
            }
        }
        rangeWithDots.push(i);
        l = i;
    }

    return rangeWithDots;
};

/**
 * Page links of a list. On phones only the first, the last and the pages next to
 * the current one are shown.
 */
export const Pagination = ({
    size = "medium",
    delta = 3,
    previousText = "Previous page",
    nextText = "Next page",
    limit,
    currentPage,
    totalDocs,
    onPageChange
}: TProps) => {
    const { getProps } = useReveal<HTMLDivElement>(revealPresets.fade);

    const totalPages = limit > 0 ? Math.ceil(totalDocs / limit) : 0;

    if (!Number.isFinite(totalPages) || totalPages <= 1) {
        return null;
    }

    const range = getPaginationRange({
        currentPage,
        totalPages,
        delta: Math.ceil(delta)
    });

    return (
        <div
            {...getProps()}
            className={macroJoin([
                "flex",
                "flex-col",
                "items-center",
                "justify-end",
                "gap-4",
                "py-4",
                "md:flex-row",
                "w-full"
            ])}>
            <nav
                className={macroJoin([
                    "inline-flex",
                    "max-w-full",
                    "items-center",
                    "gap-0.5",
                    "overflow-x-auto",
                    "p-1",
                    "sm:gap-1"
                ])}>
                <button
                    type="button"
                    onClick={() =>
                        onPageChange?.(Math.min(currentPage - 1, totalPages))
                    }
                    disabled={currentPage <= 1}
                    aria-label={previousText}
                    className={classJoiner(
                        [...pageSizeClasses[size], arrowClasses],
                        pageButtonClasses
                    )}
                    children={
                        <ChevronLeft
                            className={classJoiner(chevronSizeClasses[size])}
                            strokeWidth={1.5}
                        />
                    }
                />

                {range.map((item, index) => {
                    if (item === "...") {
                        return (
                            <span
                                key={`dots-${index}`}
                                className={classJoiner(
                                    pageSizeClasses[size],
                                    macroJoin([
                                        "inline-flex",
                                        "shrink-0",
                                        "items-center",
                                        "justify-center",
                                        "text-tertiary"
                                    ])
                                )}
                                children={
                                    <Ellipsis
                                        className={classJoiner(
                                            iconSizeClasses[size]
                                        )}
                                    />
                                }
                            />
                        );
                    }

                    const isCurrent = item === currentPage;
                    const isDistant =
                        item !== 1 &&
                        item !== totalPages &&
                        Math.abs(item - currentPage) > 1;

                    return (
                        <button
                            type="button"
                            key={item}
                            onClick={() => onPageChange?.(item)}
                            aria-current={isCurrent ? "page" : undefined}
                            className={classJoiner(
                                [
                                    ...pageSizeClasses[size],
                                    ...pageStateClasses[
                                        isCurrent ? "current" : "default"
                                    ],
                                    ...(!isDistant ? [] : ["max-sm:hidden"]),
                                    "px-2",
                                    "sm:px-3"
                                ],
                                pageButtonClasses
                            )}
                            children={item}
                        />
                    );
                })}

                <button
                    type="button"
                    onClick={() => onPageChange?.(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    aria-label={nextText}
                    className={classJoiner(
                        [...pageSizeClasses[size], arrowClasses],
                        pageButtonClasses
                    )}
                    children={
                        <ChevronRight
                            className={classJoiner(chevronSizeClasses[size])}
                            strokeWidth={1.5}
                        />
                    }
                />
            </nav>
        </div>
    );
};
