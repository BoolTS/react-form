export const macroJoin = (className: string | string[]) =>
    [
        ...new Set(
            (typeof className === "string" ? className : className.join(" "))
                .split(" ")
                .map((name) => name.trim())
                .filter((name) => !!name)
        )
    ]
        .join(" ")
        .trim();
