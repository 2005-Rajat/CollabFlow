import React, { useEffect, useRef, useState } from "react";

/** CountUp: animates a number from 0 when it scrolls into view. */
export default function CountUp({ to, decimals = 0, prefix = "", suffix = "", duration = 1400 }) {
    const ref = useRef(null);
    const [value, setValue] = useState(0);

    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (reduce || typeof IntersectionObserver === "undefined") {
            setValue(to);
            return undefined;
        }
        let raf;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            const start = performance.now();
            const tick = (now) => {
                const t = Math.min(1, (now - start) / duration);
                setValue(to * (1 - Math.pow(1 - t, 3)));
                if (t < 1) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
        });
        observer.observe(node);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(raf);
        };
    }, [to, duration]);

    return (
        <span ref={ref}>
            {prefix}
            {value.toFixed(decimals)}
            {suffix}
        </span>
    );
}