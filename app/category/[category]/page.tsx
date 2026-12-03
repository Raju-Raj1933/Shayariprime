import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCachedPosts } from "@/app/actions/postActions";
import ShayariGrid from "@/app/components/ShayariGrid";
import Breadcrumb from "@/app/components/Breadcrumb";

type Category = "sad" | "romantic" | "motivational" | "mix";

const categoryMeta: Record<Category, { title: string; description: string; hi: string; emoji: string }> = {
    sad: {
        emoji: "💔",
        hi: "दर्द भरी शायरी",
        title: "Sad Shayari in Hindi | दर्द भरी शायरी | Shayariprime",
        description:
            "Read the best Sad Shayari in Hindi on Shayariprime. Heart-touching sad poetry, dard bhari shayari, and emotional kavita that express your pain.",
    },
    romantic: {
        emoji: "🌹",
        hi: "रोमांटिक शायरी",
        title: "Romantic Shayari in Hindi | Love Poetry | Shayariprime",
        description:
            "Discover beautiful Romantic Shayari and Love Poetry in Hindi on Shayariprime. Express your love with the most heartfelt romantic kavita.",
    },
    motivational: {
        emoji: "✨",
        hi: "प्रेरणादायक शायरी",
        title: "Motivational Shayari & Quotes in Hindi | Shayariprime",
        description:
            "Find the most inspiring Motivational Shayari and life quotes in Hindi on Shayariprime. Poetry that uplifts your spirit and encourages you.",
    },
    mix: {
        emoji: "🎉",
        hi: "शुभकामना शायरी",
        title: "Mix Shayari - शुभकामना शायरी | Shayariprime",
        description: "Festival, Birthday, and special occasion Shayari in Hindi. Celebrate every moment with heartfelt poetry on Shayariprime.",
    },
};

const filterPills = [
    { label: "✨ All", value: "all" },
    { label: "💔 Sad", value: "sad" },
    { label: "🌹 Romantic", value: "romantic" },
    { label: "⚡ Motivational", value: "motivational" },
    { label: "🎉 Mix", value: "mix" },
];

interface Props {
    params: Promise<{ category: string }>;
    searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { category } = await params;
    const meta = categoryMeta[category as Category];
    if (!meta) return { title: "Shayariprime" };

    const canonicalUrl = `https://www.shayariprime.com/category/${category}`;

    return {
        title: { absolute: meta.title },
        description: meta.description,
        keywords: `hindi shayari, ${category} shayari, ${meta.hi}, kavita, poetry, shayariprime`,
        alternates: { canonical: canonicalUrl },
        openGraph: {
            title: meta.title,
            description: meta.description,
            url: canonicalUrl,
            type: "website",
            siteName: "Shayariprime",
            locale: "hi_IN",
        },
        twitter: {
            card: "summary_large_image",
            title: meta.title,
            description: meta.description,
        },
    };
}

export function generateStaticParams() {
    return [
        { category: "sad" },
        { category: "romantic" },
        { category: "motivational" },
        { category: "mix" },
    ];
}

export const revalidate = 60;
const LIMIT = 15;

export default async function CategoryPage({ params, searchParams }: Props) {
    const { category } = await params;
    const sp = await searchParams;
    const page = Math.max(1, parseInt(sp.page ?? "1", 10));

    const meta = categoryMeta[category as Category];
    if (!meta) {
        return (
            <div className="text-center py-32">
                <h1 className="text-2xl text-purple-300">Category not found</h1>
            </div>
        );
    }

    const { posts, total } = await getCachedPosts(category, LIMIT, page, false, "shayari");
    const totalPages = Math.ceil(total / LIMIT);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: meta.hi,
        description: meta.description,
        url: `https://www.shayariprime.com/category/${category}`,
        publisher: {
            "@type": "Organization",
            name: "Shayariprime",
            url: "https://www.shayariprime.com",
        },
        inLanguage: "hi",
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <div className="max-w-7xl mx-auto px-4 pt-4">
                <Breadcrumb items={[{ label: meta.hi, href: `/category/${category}` }]} />
            </div>

            {/* Hero */}
            <section className="pt-4 pb-8 px-4 text-center">
                <div className="max-w-2xl mx-auto">
                    <div className="text-5xl mb-4">{meta.emoji}</div>
                    <h1 className="text-3xl sm:text-4xl font-bold gradient-text mb-2">
                        {meta.hi}
                    </h1>
                    <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                        {total} beautiful {category} shayari — sorted by popularity
                    </p>
                </div>
            </section>

            {/* Category filter pills */}
            <section className="px-4 mb-8 max-w-7xl mx-auto">
                <div className="flex flex-wrap gap-2 justify-center">
                    {filterPills.map((cat) => {
                        const active = category === cat.value;
                        return (
                            <Link
                                key={cat.value}
                                href={cat.value === "all" ? "/" : `/category/${cat.value}`}
                                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                                style={{
                                    background: active ? "rgba(124,58,237,0.35)" : "rgba(124,58,237,0.08)",
                                    border: `1px solid ${active ? "#7c3aed" : "rgba(124,58,237,0.2)"}`,
                                    color: active ? "#e9d5ff" : "var(--color-text-muted)",
                                }}
                                aria-current={active ? "page" : undefined}
                            >
                                {cat.label}
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Grid */}
            <section className="px-4 pb-12 max-w-7xl mx-auto">
                {posts.length > 0 ? (
                    <>
                        <ShayariGrid posts={posts} />
                        {/* Pagination */}
                        {totalPages > 1 && (
                            <nav className="flex justify-center items-center gap-2 mt-12" aria-label="Pagination">
                                {page > 1 && (
                                    <Link
                                        href={`/category/${category}?page=${page - 1}`}
                                        className="w-9 h-9 flex items-center justify-center rounded-full text-purple-300/60 hover:bg-purple-600/20 hover:text-purple-300 transition-all"
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft size={16} />
                                    </Link>
                                )}
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                    <Link
                                        key={p}
                                        href={`/category/${category}?page=${p}`}
                                        className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium transition-all ${p === page
                                            ? "bg-purple-600 text-white"
                                            : "text-purple-300/60 hover:bg-purple-600/20 hover:text-purple-300"
                                            }`}
                                        aria-current={p === page ? "page" : undefined}
                                    >
                                        {p}
                                    </Link>
                                ))}
                                {page < totalPages && (
                                    <Link
                                        href={`/category/${category}?page=${page + 1}`}
                                        className="w-9 h-9 flex items-center justify-center rounded-full text-purple-300/60 hover:bg-purple-600/20 hover:text-purple-300 transition-all"
                                        aria-label="Next page"
                                    >
                                        <ChevronRight size={16} />
                                    </Link>
                                )}
                            </nav>
                        )}
                    </>
                ) : (
                    <div className="text-center py-24">
                        <div className="text-5xl mb-4">{meta.emoji}</div>
                        <p className="text-purple-300/60">No {category} shayari yet. Check back soon!</p>
                    </div>
                )}
            </section>
        </>
    );
}
