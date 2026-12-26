import type { AnimationEvent, ReactNode } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import { useState } from "react";

type TProps = {
    open: boolean;
    keepMounted?: boolean;
    children?: ReactNode;
};

type TPhase = "opening" | "opened" | "closing" | "closed";

const phaseClassNames: Readonly<Record<TPhase, Array<string>>> = Object.freeze({
    opening: ["animate-collapse-show"],
    opened: [],
    closing: ["animate-collapse-hide"],
    closed: []
});

/**
 * Animates its children open and closed. They are unmounted while closed, so
 * fields inside leave their form; `keepMounted` only hides them, and the form
 * keeps validating them.
 * Closing waits for the animation end, so reduced motion shortens the animation
 * instead of removing it. Content is clipped only while moving, so that
 * dropdowns can overflow once opened.
 */
export const Collapse = ({ open, keepMounted = false, children }: TProps) => {
    const [previousOpen, setPreviousOpen] = useState<boolean>(open);
    const [phase, setPhase] = useState<TPhase>(open ? "opened" : "closed");

    if (open !== previousOpen) {
        setPreviousOpen(open);
        setPhase(open ? "opening" : "closing");
    }

    const animationEndHandler = (event: AnimationEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) {
            return;
        }

        setPhase(open ? "opened" : "closed");
    };

    return (
        (keepMounted || phase !== "closed") && (
            <div
                className={classJoiner(
                    phaseClassNames[phase],
                    macroJoin([
                        "grid",
                        "grid-cols-[minmax(0,1fr)]",
                        "motion-reduce:[animation-duration:1ms]"
                    ])
                )}
                hidden={phase === "closed"}
                inert={!open}
                onAnimationEnd={animationEndHandler}>
                <div
                    className={classJoiner(
                        phase === "opened" ? [] : ["overflow-hidden"],
                        "min-h-0"
                    )}
                    children={children}
                />
            </div>
        )
    );
};
