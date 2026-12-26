import type { ComponentProps, ReactNode } from "react";
type TProps = Omit<ComponentProps<"button">, "className"> & {
    kind?: "normal" | "primary" | "warning" | "danger";
    size?: "small" | "medium" | "large";
    className?: string | Array<string>;
    labelClassName?: string;
    content?: ReactNode;
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    loading?: boolean;
};
export declare const Button: ({ kind, size, className, labelClassName, startIcon, endIcon, loading, disabled, children, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
