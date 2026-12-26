import type { ComponentProps, ReactNode } from "react";
type TProps<T extends string = string> = ComponentProps<"table"> & {
    size?: "small" | "medium" | "large";
    schema: Record<T | string, Omit<ComponentProps<"th">, "title" | "className"> & {
        title: ReactNode;
        className?: string | Array<string>;
        itemClassName?: string | Array<string>;
    }>;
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
/**
 * Data table with loading and empty states. New rows fade in, and a reload keeps
 * the current rows dimmed until the new data arrives, so the height never jumps.
 * Give `rowKey` when rows hold fields or other state, so that they keep it when
 * rows are added, removed or reordered. Below the "xl" width it scrolls sideways,
 * unless `config.responsive` is `false`.
 */
export declare const Table: <T extends string = string>({ size, className, wrapperClassName, schema, data, config: { border, borderRadius, responsive, stickyHeader }, loading, emptyText, loadingText, rowKey, ...rootProps }: TProps<T>) => import("react").JSX.Element;
export {};
