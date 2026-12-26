import type { ComponentProps, ReactNode } from "react";
type TProps = ComponentProps<"label"> & {
    size?: "small" | "medium" | "large";
    required?: boolean;
    subChildren?: ReactNode;
};
export declare const Label: ({ size, required, className, children, subChildren, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
