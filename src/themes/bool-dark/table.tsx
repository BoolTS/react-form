import type { ComponentProps, ReactNode, RefObject } from "react";

import { useReveal } from "@awesome-reveal/react";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    tableHeadSizeClasses,
    tableRowSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { revealPresets } from "@root/themes/bool-dark/utils/reveals";
import { FolderSearch, LoaderCircle } from "lucide-react";
import { useEffect, useRef } from "react";

type TProps<T extends string = string> = ComponentProps<"table"> & {
    size?: "small" | "medium" | "large";
    schema: Record<
        T | string,
        Omit<ComponentProps<"th">, "title" | "className"> & {
            title: ReactNode;
            className?: string | Array<string>;
            itemClassName?: string | Array<string>;
        }
    >;
    data?: Array<Record<T, ReactNode>> | null;
    config?: Partial<{
        border: boolean;
        borderRadius: boolean;
        responsive: boolean;
        stickyHeader: boolean;
    }>;
    loading?: boolean;
    emptyText?: ReactNode;
    loadingText?: ReactNode;
    rowKey?: (item: Record<T, ReactNode>, index: number) => string | number;
    wrapperClassName?: string | Array<string>;
};

const MAX_STAGGERED_ROWS = 10;
const ROW_STAGGER = 25;
const HEIGHT_DURATION = 300;

/**
 * Animates the wrapper to its new height when the table inside it grows or
 * shrinks. The observer runs before the paint, so the new height never flashes.
 * Window resizes are not animated.
 */
const useSmoothHeight = (tableRef: RefObject<HTMLTableElement | null>) => {
    useEffect(() => {
        const table = tableRef.current;
        const wrapper = table?.parentElement;

        if (!wrapper || !table) {
            return;
        }

        let animation: Animation | undefined;
        let height = wrapper.offsetHeight;
        let windowWidth = window.innerWidth;

        const observer = new ResizeObserver(() => {
            const isAnimating = animation?.playState === "running";
            const from = isAnimating ? wrapper.offsetHeight : height;

            animation?.cancel();

            const to = wrapper.offsetHeight;
            const isWindowResized = windowWidth !== window.innerWidth;

            height = to;
            windowWidth = window.innerWidth;

            if (
                from === to ||
                isWindowResized ||
                window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ) {
                return;
            }

            animation = wrapper.animate(
                [
                    { height: `${from}px`, overflow: "hidden" },
                    { height: `${to}px`, overflow: "hidden" }
                ],
                { duration: HEIGHT_DURATION, easing: "ease-out" }
            );
        });

        observer.observe(table);

        return () => {
            observer.disconnect();
            animation?.cancel();
        };
    }, [tableRef]);
};

/**
 * Data table with loading and empty states. New rows fade in, and a reload keeps
 * the current rows dimmed until the new data arrives, so the height never jumps.
 * Give `rowKey` when rows hold fields or other state, so that they keep it when
 * rows are added, removed or reordered. Below the "xl" width it scrolls sideways,
 * unless `config.responsive` is `false`.
 */
export const Table = <T extends string = string>({
    size = "medium",
    className = "",
    wrapperClassName = [],
    schema,
    data,
    config: {
        border = false,
        borderRadius = false,
        responsive = true,
        stickyHeader = false
    } = {},
    loading = false,
    emptyText = "No data",
    loadingText = "Fetching data",
    rowKey = (_, index) => `dataRow.${index}`,
    ...rootProps
}: TProps<T>) => {
    const tableRef = useRef<HTMLTableElement | null>(null);
    const { getProps } = useReveal<HTMLDivElement>(revealPresets.surface);

    useSmoothHeight(tableRef);

    const columns = Object.entries(schema).map(([key, value]) => ({
        ...value,
        key: key as T
    }));
    const hasRows = !!data && data.length !== 0;
    const isRefreshing = loading && hasRows;

    return (
        <div
            {...getProps()}
            aria-busy={loading}
            className={classJoiner(
                [
                    ...(!borderRadius ? [] : ["rounded-xl"]),
                    ...(!responsive ? [] : ["max-xl:overflow-x-auto"]),
                    ...[wrapperClassName].flat()
                ],
                macroJoin([
                    "relative",
                    "border-undenary",
                    "border",
                    "text-septenary",
                    "bg-quaternary"
                ])
            )}>
            <table
                {...rootProps}
                ref={tableRef}
                className={classJoiner(
                    [
                        ...(!borderRadius ? [] : ["rounded-xl"]),
                        ...(!responsive ? [] : ["max-xl:min-w-240"]),
                        ...textSizeClasses[size],
                        className
                    ],
                    macroJoin(["transition-all", "border-collapse", "w-full"])
                )}>
                <thead
                    className={classJoiner(
                        !stickyHeader ? [] : ["sticky top-0"],
                        "bg-octonary"
                    )}>
                    <tr
                        className={classJoiner(
                            [
                                ...tableHeadSizeClasses[size],
                                ...(!border
                                    ? []
                                    : [
                                          "[&_th]:border-undenary",
                                          "[&_th]:border-r",
                                          "[&_th]:last:border-r-0"
                                      ]),
                                ...(!borderRadius
                                    ? []
                                    : [
                                          "[&_th]:first:rounded-tl-xl",
                                          "[&_th]:last:rounded-tr-xl"
                                      ])
                            ],
                            macroJoin([
                                "[&_th]:text-tertiary",
                                "[&_th]:transition-all",

                                "[&_th]:text-left",

                                "[&_th]:font-medium"
                            ])
                        )}>
                        {columns.map(
                            (
                                {
                                    key,
                                    title,
                                    className,
                                    itemClassName: _itemClassName,
                                    ...lineProps
                                },
                                index
                            ) => (
                                <th
                                    {...lineProps}
                                    key={!key ? `random-key-${index}` : key}
                                    scope="col"
                                    className={
                                        !className
                                            ? undefined
                                            : classJoiner([
                                                  ...(typeof className ===
                                                  "string"
                                                      ? [className]
                                                      : className)
                                              ])
                                    }
                                    children={title}
                                />
                            )
                        )}
                    </tr>
                </thead>
                <tbody
                    className={classJoiner(
                        !isRefreshing
                            ? []
                            : ["opacity-50", "pointer-events-none"],
                        macroJoin([
                            "divide-y",
                            "divide-undenary",
                            "transition-opacity",
                            "duration-200"
                        ])
                    )}>
                    {!hasRows ? (
                        <tr>
                            <td colSpan={columns.length} className="px-6 py-8">
                                <div
                                    className={macroJoin([
                                        "flex",
                                        "flex-col",
                                        "items-center",
                                        "gap-3"
                                    ])}>
                                    <div className="grow-0">
                                        {!loading ? (
                                            <FolderSearch
                                                strokeWidth={1}
                                                className={macroJoin([
                                                    "text-tertiary",
                                                    "size-16"
                                                ])}
                                            />
                                        ) : (
                                            <LoaderCircle
                                                strokeWidth={1}
                                                className={macroJoin([
                                                    "text-tertiary",
                                                    "size-16",
                                                    "animate-spin"
                                                ])}
                                            />
                                        )}
                                    </div>
                                    <div className="grow-0">
                                        <span
                                            className={macroJoin([
                                                "text-tertiary",
                                                "text-base",
                                                "font-medium"
                                            ])}
                                            children={
                                                !loading
                                                    ? emptyText
                                                    : loadingText
                                            }
                                        />
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        data.map((item, index) => (
                            <tr
                                key={rowKey(item, index)}
                                style={{
                                    animationDelay: `${Math.min(index, MAX_STAGGERED_ROWS) * ROW_STAGGER}ms`
                                }}
                                className={classJoiner(
                                    [
                                        ...tableRowSizeClasses[size],
                                        ...(!border
                                            ? []
                                            : [
                                                  "[&_td]:border-r",
                                                  "[&_td]:last:border-r-0"
                                              ]),
                                        ...(!borderRadius
                                            ? []
                                            : [
                                                  "last:[&_td]:first:rounded-bl-xl",
                                                  "last:[&_td]:last:rounded-br-xl"
                                              ])
                                    ],
                                    macroJoin([
                                        "animate-table-row-show",
                                        "motion-reduce:animate-none",
                                        "bg-quaternary",
                                        "hover:bg-undenary",
                                        "has-focus-visible:bg-undenary",
                                        "has-focus-visible:[&>td]:first:shadow-[inset_3px_0_0]",
                                        "has-focus-visible:[&>td]:first:shadow-secondary",
                                        "[&_td]:border-undenary",
                                        "group",
                                        "transition-all",
                                        "duration-200",
                                        "ease-out",
                                        "cursor-pointer",
                                        "[&_td]:transition-all",

                                        "[&_td]:border-t"
                                    ])
                                )}>
                                {columns.map(
                                    ({ key, itemClassName }, columnIndex) => (
                                        <td
                                            key={`column.${columnIndex}.${index}`}
                                            scope="col"
                                            className={
                                                !itemClassName
                                                    ? undefined
                                                    : classJoiner([
                                                          ...(typeof itemClassName ===
                                                          "string"
                                                              ? [itemClassName]
                                                              : itemClassName)
                                                      ])
                                            }
                                            children={item[key]}
                                        />
                                    )
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            {isRefreshing && (
                <div
                    className={macroJoin([
                        "absolute",
                        "inset-0",
                        "flex",
                        "items-center",
                        "justify-center",
                        "pointer-events-none",
                        "animate-fade-in"
                    ])}>
                    <LoaderCircle
                        strokeWidth={1.25}
                        className={macroJoin([
                            "text-secondary",
                            "size-10",
                            "animate-spin"
                        ])}
                    />
                </div>
            )}
        </div>
    );
};
