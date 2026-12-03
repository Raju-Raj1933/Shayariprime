"use client";

import { useState, useEffect, startTransition } from "react";
import { useSession } from "next-auth/react";
import ShayariCard from "./ShayariCard";
import type { PostData } from "@/app/actions/postActions";

interface ShayariGridProps {
    posts: PostData[];
}

/** Number of cards to hydrate eagerly (above the fold on desktop = 3 columns × 1 row) */
const EAGER_COUNT = 3;

/**
 * Client wrapper for the card grid.
 * Calls useSession() ONCE here instead of 15x inside each card.
 * Renders first 3 cards immediately, defers the rest to reduce TBT.
 */
export default function ShayariGrid({ posts }: ShayariGridProps) {
    const { data: session } = useSession();
    const userId = (session?.user as { id?: string })?.id ?? "";
    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
    const [showAll, setShowAll] = useState(false);

    // Defer rendering of below-fold cards until after initial hydration
    useEffect(() => {
        startTransition(() => {
            setShowAll(true);
        });
    }, []);

    const handleCommentToggle = (postId: string) => {
        setActiveCommentId((prev) => (prev === postId ? null : postId));
    };

    const eagerPosts = posts.slice(0, EAGER_COUNT);
    const deferredPosts = showAll ? posts.slice(EAGER_COUNT) : [];

    return (
        <div className="cards-grid">
            {eagerPosts.map((post, i) => (
                <ShayariCard
                    key={post._id}
                    post={post}
                    index={i}
                    userId={userId}
                    showComments={activeCommentId === post._id}
                    onCommentToggle={handleCommentToggle}
                />
            ))}
            {deferredPosts.map((post, i) => (
                <ShayariCard
                    key={post._id}
                    post={post}
                    index={EAGER_COUNT + i}
                    userId={userId}
                    showComments={activeCommentId === post._id}
                    onCommentToggle={handleCommentToggle}
                />
            ))}
        </div>
    );
}
