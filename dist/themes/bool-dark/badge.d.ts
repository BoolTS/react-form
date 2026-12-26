import type { ReactNode } from "react";
type TProps = {
    kind?: keyof typeof kindClasses;
    size?: "small" | "medium" | "large";
    title?: string;
    className?: string | Array<string>;
    children?: ReactNode;
};
declare const kindClasses: Readonly<{
    normal: string[];
    primary: string[];
    success: string[];
    warning: string[];
    danger: string[];
    info: string[];
    indigo: string[];
    purple: string[];
    pink: string[];
    orange: string[];
}>;
export declare const Badge: ({ kind, size, className, children, title }: TProps) => import("react").JSX.Element;
export {};
