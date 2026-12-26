export type TSize = "small" | "medium" | "large";

export const boxSizeClasses = Object.freeze({
    small: ["size-8"],
    medium: ["size-10"],
    large: ["size-12"]
});

export const boxIconSizeClasses = Object.freeze({
    small: ["size-5"],
    medium: ["size-6"],
    large: ["size-7"]
});

export const buttonSizeClasses = Object.freeze({
    small: ["h-8", "px-3", "text-xs"],
    medium: ["h-10", "px-4", "text-sm"],
    large: ["h-12", "px-5", "text-base"]
});

export const inputSizeClasses = Object.freeze({
    small: ["h-7.5", "px-3", "text-xs"],
    medium: ["h-9.5", "px-4", "text-sm"],
    large: ["h-11.5", "px-5", "text-base"]
});

export const selectSizeClasses = Object.freeze({
    small: ["h-7.5", "ps-3", "pe-8", "text-xs"],
    medium: ["h-9.5", "ps-4", "pe-9", "text-sm"],
    large: ["h-11.5", "ps-5", "pe-10", "text-base"]
});

export const textAreaSizeClasses = Object.freeze({
    small: ["min-h-7.5", "px-3", "py-1.5", "text-xs"],
    medium: ["min-h-9.5", "px-4", "py-2", "text-sm"],
    large: ["min-h-11.5", "px-5", "py-2.5", "text-base"]
});

export const optionSizeClasses = Object.freeze({
    small: ["min-h-8", "px-3", "py-1.5", "text-xs"],
    medium: ["min-h-10", "px-4", "py-2", "text-sm"],
    large: ["min-h-12", "px-5", "py-2.5", "text-base"]
});

export const checkSizeClasses = Object.freeze({
    small: ["size-4"],
    medium: ["size-5"],
    large: ["size-6"]
});

export const checkIconSizeClasses = Object.freeze({
    small: ["size-2.5"],
    medium: ["size-3"],
    large: ["size-4"]
});

export const iconSizeClasses = Object.freeze({
    small: ["size-3.5"],
    medium: ["size-4"],
    large: ["size-5"]
});

export const textSizeClasses = Object.freeze({
    small: ["text-xs"],
    medium: ["text-sm"],
    large: ["text-base"]
});

export const badgeSizeClasses = Object.freeze({
    small: ["px-2", "py-0.5", "text-xs"],
    medium: ["px-2.5", "py-1", "text-xs"],
    large: ["px-3", "py-1", "text-sm"]
});

export const toggleTrackSizeClasses = Object.freeze({
    small: ["h-5", "w-9"],
    medium: ["h-6", "w-11"],
    large: ["h-7", "w-13"]
});

export const toggleKnobSizeClasses = Object.freeze({
    small: ["size-4", "translate-x-4"],
    medium: ["size-5", "translate-x-5"],
    large: ["size-6", "translate-x-6"]
});

export const panelSizeClasses = Object.freeze({
    small: ["px-3", "py-2"],
    medium: ["px-4", "py-3"],
    large: ["px-5", "py-4"]
});

export const panelTitleSizeClasses = Object.freeze({
    small: ["text-sm"],
    medium: ["text-base"],
    large: ["text-lg"]
});

export const panelIconSizeClasses = Object.freeze({
    small: ["size-5"],
    medium: ["size-6"],
    large: ["size-7"]
});

export const modalSizeClasses = Object.freeze({
    small: ["max-w-lg"],
    medium: ["max-w-3xl"],
    large: ["max-w-5xl"]
});

export const sectionSizeClasses = Object.freeze({
    small: ["p-4"],
    medium: ["p-4", "sm:p-6"],
    large: ["p-6", "sm:p-8"]
});

export const sectionHeadingSizeClasses = Object.freeze({
    small: ["mb-4"],
    medium: ["mb-6"],
    large: ["mb-8"]
});

export const sectionTitleSizeClasses = Object.freeze({
    small: ["text-lg"],
    medium: ["text-xl"],
    large: ["text-2xl"]
});

export const chevronSizeClasses = Object.freeze({
    small: ["size-4"],
    medium: ["size-5"],
    large: ["size-6"]
});

export const pageSizeClasses = Object.freeze({
    small: ["h-8", "min-w-7", "sm:min-w-8", "text-xs"],
    medium: ["h-10", "min-w-8", "sm:min-w-10", "text-sm"],
    large: ["h-12", "min-w-10", "sm:min-w-12", "text-base"]
});

export const tableHeadSizeClasses = Object.freeze({
    small: ["[&_th]:px-4", "[&_th]:py-2", "[&_th]:text-xs"],
    medium: ["[&_th]:px-6", "[&_th]:py-4", "[&_th]:text-xs"],
    large: ["[&_th]:px-8", "[&_th]:py-5", "[&_th]:text-sm"]
});

export const tableRowSizeClasses = Object.freeze({
    small: ["[&_td]:px-4", "[&_td]:py-2"],
    medium: ["[&_td]:px-6", "[&_td]:py-4"],
    large: ["[&_td]:px-8", "[&_td]:py-5"]
});

export const cardSizeClasses = Object.freeze({
    small: ["gap-4"],
    medium: ["gap-6"],
    large: ["gap-8"]
});

export const cardHeaderSizeClasses = Object.freeze({
    small: ["px-4", "pt-4", "[.border-b]:pb-4"],
    medium: ["px-6", "pt-6", "[.border-b]:pb-6"],
    large: ["px-8", "pt-8", "[.border-b]:pb-8"]
});

export const cardContentSizeClasses = Object.freeze({
    small: ["px-4", "last:pb-4"],
    medium: ["px-6", "last:pb-6"],
    large: ["px-8", "last:pb-8"]
});

export const cardFooterSizeClasses = Object.freeze({
    small: ["px-4", "pb-4", "[.border-t]:pt-4"],
    medium: ["px-6", "pb-6", "[.border-t]:pt-6"],
    large: ["px-8", "pb-8", "[.border-t]:pt-8"]
});
