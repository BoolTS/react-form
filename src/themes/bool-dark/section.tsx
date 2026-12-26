import type { ReactNode } from "react";

import { useReveal } from "@awesome-reveal/react";
import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    sectionHeadingSizeClasses,
    sectionSizeClasses,
    sectionTitleSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { revealPresets } from "@root/themes/bool-dark/utils/reveals";

type TProps = {
    size?: "small" | "medium" | "large";
    children?: ReactNode;
    className?: string | Array<string>;
    heading?: {
        title: ReactNode;
        description?: ReactNode;
        actions?: ReactNode;
    };
    reveal?: keyof typeof revealPresets | false;
};

/**
 * Bordered page section with an optional heading. It reveals itself on entry;
 * use `reveal="fade"` when it is nested in another revealed element.
 */
export const Section = ({
    size = "medium",
    children,
    className = [],
    heading,
    reveal = "surface"
}: TProps) => {
    const { getProps } = useReveal<HTMLDivElement>(
        revealPresets[reveal || "surface"]
    );

    return (
        (children || heading) && (
            <div
                {...(!reveal ? {} : getProps())}
                className={classJoiner(
                    [...sectionSizeClasses[size], ...[className].flat()],
                    macroJoin([
                        "transition-all",
                        "rounded-xl",
                        "border",
                        "bg-octonary",
                        "text-septenary",
                        "border-quaternary"
                    ])
                )}>
                {heading && (
                    <div
                        className={classJoiner(
                            sectionHeadingSizeClasses[size],
                            macroJoin([
                                "flex",
                                "flex-wrap",
                                "sm:flex-nowrap",
                                "items-center",
                                "gap-x-6",
                                "gap-y-4"
                            ])
                        )}>
                        <div className="grow">
                            {!["string", "number", "boolean"].includes(
                                typeof heading.title
                            ) ? (
                                heading.title
                            ) : (
                                <h4
                                    className={classJoiner(
                                        sectionTitleSizeClasses[size],
                                        macroJoin([
                                            "font-heading",
                                            "font-medium",
                                            "text-white"
                                        ])
                                    )}
                                    children={heading.title}
                                />
                            )}
                            {heading.description && (
                                <p
                                    className={classJoiner(
                                        textSizeClasses[size],
                                        macroJoin(["mt-1", "text-tertiary"])
                                    )}
                                    children={heading.description}
                                />
                            )}
                        </div>
                        {heading.actions && (
                            <div
                                className="grow-0"
                                children={heading.actions}
                            />
                        )}
                    </div>
                )}
                {children}
            </div>
        )
    );
};
