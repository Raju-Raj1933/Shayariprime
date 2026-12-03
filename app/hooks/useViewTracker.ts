import { useEffect, useRef } from "react";
import { incrementView } from "@/app/actions/postActions";

/**
 * Shared IntersectionObserver — ONE instance for ALL cards on the page.
 *
 * Previously: 15 cards = 15 separate IntersectionObserver instances + 15 timers.
 * Now: 1 observer + 1 timer map = dramatically less main-thread pressure.
 *
 * Rules (same as how major social feeds work):
 *  - Card must be ≥30% visible on screen.
 *  - Must stay visible for 2 seconds continuously.
 *  - Counted at most ONCE per browser session (sessionStorage guard).
 *  - Timer resets if the user scrolls the card away before 2s.
 */

// Module-level shared state (lives once per page, not per component)
const timers = new Map<Element, ReturnType<typeof setTimeout>>();
const postIds = new Map<Element, string>();
const firedSet = new Set<string>();

let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver {
    if (sharedObserver) return sharedObserver;

    sharedObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const el = entry.target;
                const postId = postIds.get(el);
                if (!postId) continue;

                if (entry.isIntersecting) {
                    // Start 2-second dwell timer
                    if (!timers.has(el)) {
                        const timer = setTimeout(() => {
                            firedSet.add(postId);
                            sessionStorage.setItem(`v_${postId}`, "1");
                            incrementView(postId).catch(() => { });
                            timers.delete(el);
                            sharedObserver?.unobserve(el);
                            postIds.delete(el);
                        }, 2000);
                        timers.set(el, timer);
                    }
                } else {
                    // User scrolled away — cancel timer, don't count
                    const timer = timers.get(el);
                    if (timer) {
                        clearTimeout(timer);
                        timers.delete(el);
                    }
                }
            }
        },
        { threshold: 0.3 } // 30% of card must be on screen
    );

    return sharedObserver;
}

export function useViewTracker(postId: string) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Already counted this session — nothing to do
        if (firedSet.has(postId) || sessionStorage.getItem(`v_${postId}`)) {
            firedSet.add(postId);
            return;
        }

        const el = ref.current;
        if (!el) return;

        const observer = getSharedObserver();
        postIds.set(el, postId);
        observer.observe(el);

        return () => {
            observer.unobserve(el);
            const timer = timers.get(el);
            if (timer) {
                clearTimeout(timer);
                timers.delete(el);
            }
            postIds.delete(el);
        };
    }, [postId]);

    return ref;
}
