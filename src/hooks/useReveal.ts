import { useEffect } from "react";

export default function useReveal() {
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                    }
                });
            },
            { threshold: 0.15 }
        );

        // Function to observe all .reveal elements
        const observeElements = () => {
            const elements = document.querySelectorAll(".reveal");
            elements.forEach((el) => observer.observe(el));
        };

        // Initial observation
        observeElements();

        // Re-observe when DOM changes (for dynamically added content)
        const mutationObserver = new MutationObserver(() => {
            observeElements();
        });

        mutationObserver.observe(document.body, {
            childList: true,
            subtree: true,
        });

        return () => {
            observer.disconnect();
            mutationObserver.disconnect();
        };
    }, []);
}
