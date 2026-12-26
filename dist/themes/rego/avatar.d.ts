import type { ComponentProps } from "react";
type TProps = ComponentProps<"div"> & {
    size?: "small" | "medium" | "large";
};
export declare const Avatar: ({ size, className, ...props }: TProps) => import("react").JSX.Element;
export {};
