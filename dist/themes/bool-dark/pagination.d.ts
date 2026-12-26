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
/**
 * Page links of a list. On phones only the first, the last and the pages next to
 * the current one are shown.
 */
export declare const Pagination: ({ size, delta, previousText, nextText, limit, currentPage, totalDocs, onPageChange }: TProps) => import("react").JSX.Element | null;
export {};
