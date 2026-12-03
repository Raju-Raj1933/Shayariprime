"use client";

import { useState, useEffect, startTransition } from "react";
import { useSession } from "next-auth/react";
import KavitaCard from "./KavitaCard";
import type { PostData } from "@/app/actions/postActions";

interface KavitaGridProps {
    posts: PostData[];
}

const EAGER_COUNT = 3;

/**
 * Grid wrapper for Kavita listing page.
 * Renders first 3 cards eagerly, defers the rest to reduce TBT.
 */
export default function KavitaGrid({ posts }: KavitaGridProps) {
    const { data: session } = useSession();
    const userId = (session?.user as { id?: string })?.id ?? "";
    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
    const [showAll, setShowAll] = useState(false);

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
                <KavitaCard
                    key={post._id}
                    post={post}
                    index={i}
                    userId={userId}
                    showComments={activeCommentId === post._id}
                    onCommentToggle={handleCommentToggle}
                />
            ))}
            {deferredPosts.map((post, i) => (
                <KavitaCard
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
