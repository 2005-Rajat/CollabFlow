import React, { useRef } from "react";

/**
 * Tilt3D: gives any card a soft 3D tilt that follows the mouse, plus a
 * spotlight glow. Mouse only (touch and reduced-motion users get a flat card).
 * Props: max = maximum tilt in degrees.
 */
export default function Tilt3D({ children, className = "", max = 7, as: Tag = "div", ...rest }) {
    const ref = useRef(null);
    const frame = useRef(0);

    const handleMove = (e) => {
        if (e.pointerType && e.pointerType !== "mouse") return;
        const node = ref.current;
        if (!node) return;
        const { clientX, clientY } = e;
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            const r = node.getBoundingClientRect();
            const px = (clientX - r.left) / r.width;
            const py = (clientY - r.top) / r.height;
            node.classList.add("is-tilting");
            node.style.setProperty("--ry", `${(px - 0.5) * 2 * max}deg`);
            node.style.setProperty("--rx", `${(0.5 - py) * 2 * max}deg`);
            node.style.setProperty("--mx", `${px * 100}%`);
            node.style.setProperty("--my", `${py * 100}%`);
        });
    };

    const reset = () => {
        const node = ref.current;
        if (!node) return;
        cancelAnimationFrame(frame.current);
        node.classList.remove("is-tilting");
        node.style.setProperty("--rx", "0deg");
        node.style.setProperty("--ry", "0deg");
    };

    return (
        <Tag
            ref={ref}
            className={`tilt ${className}`}
            onPointerMove={handleMove}
            onPointerLeave={reset}
            {...rest}
        >
            {children}
        </Tag>
    );
}