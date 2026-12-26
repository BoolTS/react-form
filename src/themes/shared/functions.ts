export const classJoiner = (
    className: string | string[],
    bypass: string = ""
) =>
    [
        ...new Set(
            (typeof className === "string" ? className : className.join(" "))
                .split(" ")
                .map((name) => name.trim())
                .filter((name) => !!name)
        ),
        bypass.trim()
    ]
        .join(" ")
        .trim();
