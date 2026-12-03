import type { Metadata } from "next";
import { getCachedPosts } from "@/app/actions/postActions";
import KavitaGrid from "@/app/components/KavitaGrid";
import Breadcrumb from "@/app/components/Breadcrumb";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Category = "sad" | "romantic" | "motivational" | "mix";

const categoryMeta: Record<Category, { titleHi: string; desc: string; emoji: string; title: string; description: string }> = {
    sad: {
        titleHi: "दर्द की कविताएँ",
        desc: "Sad Kavita",
        emoji: "💔",
        title: "Sad Kavita - दर्द भरी कविताएँ | Shayariprime",
        description: "Read heart-touching Sad Kavita in Hindi. A beautiful collection of dard bhari kavita and emotional poetry with original content.",
    },
    romantic: {
        titleHi: "रोमांटिक कविताएँ",
        desc: "Romantic Kavita",
        emoji: "🌹",
        title: "Romantic Kavita - लव कविताएँ | Shayariprime",
        description: "Discover deep Romantic Kavita and love poetry in Hindi. Soulful and meaningful words to express your love.",
    },
    motivational: {
        titleHi: "प्रेरणादायक कविताएँ",
        desc: "Motivational Kavita",
        emoji: "✨",
        title: "Motivational Kavita - प्रेरणादायक कविताएँ | Shayariprime",
        description: "Find highly inspiring Motivational Kavita in Hindi to encourage and uplift you towards success.",
    },
    mix: {
        titleHi: "शुभकामना कविताएँ",
        desc: "Mix Kavita",
        emoji: "🎉",
        title: "Mix Kavita - शुभकामना कविताएँ | Shayariprime",
        description: "Festival, Birthday, and special occasion Kavita in Hindi. Celebrate every moment with heartfelt poetry on Shayariprime.",
    },
};

interface Props {
    params: Promise<{ category: string }>;
    searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { category } = await params;
    const meta = categoryMeta[category as Category];
    if (!meta) return { title: "Kavita | Shayariprime" };

    const canonicalUrl = `https://www.shayariprime.com/kavita/category/${category}`;
    return {
        title: { absolute: meta.title },
        description: meta.description,
        keywords: `${category} kavita, ${meta.titleHi}, hindi kavita, hindi poetry, shayariprime`,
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

const categories = [
    { value: "all", label: "[ ALL ]" },
    { value: "sad", label: "[ SAD ]" },
    { value: "romantic", label: "[ ROMANTIC ]" },
    { value: "motivational", label: "[ MOTIVATIONAL ]" },
    { value: "mix", label: "[ MIX ]" },
];

export default async function KavitaCategoryPage({ params, searchParams }: Props) {
    const { category } = await params;
    const sp = await searchParams;
    const page = Math.max(1, parseInt(sp.page || "1", 10));

    const meta = categoryMeta[category as Category];
    if (!meta) {
        return (
            <div className="kavita-bw text-center py-32">
                <h1 className="text-2xl" style={{ color: "var(--kv-text)" }}>Category not found</h1>
            </div>
        );
    }

    const { posts, total } = await getCachedPosts(
        category,
        LIMIT,
        page,
        false,
        "kavita"
    );

    const totalPages = Math.ceil(total / LIMIT);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": meta.titleHi,
        "description": meta.desc,
        "url": `https://www.shayariprime.com/kavita/category/${category}`,
        "publisher": {
            "@type": "Organization",
            "name": "Shayariprime",
            "url": "https://www.shayariprime.com"
        },
        "inLanguage": "hi",
    };

    return (
        <div className="kavita-bw">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <div className="max-w-5xl mx-auto px-4 py-8">
                {/* Breadcrumb */}
                <Breadcrumb
                    variant="kavita"
                    items={[
                        { label: "Kavita", href: "/kavita" },
                        { label: meta.titleHi },
                    ]}
                />

                {/* Hero */}
                <section className="text-center mb-10">
                    <div className="text-5xl mb-4">{meta.emoji}</div>
                    <h1
                        className="text-3xl sm:text-4xl font-bold mb-2"
                        style={{ color: "var(--kv-text)" }}
                    >
                        {meta.titleHi}
                    </h1>
                    <p className="text-sm font-mono" style={{ color: "var(--kv-text-muted)" }}>
                        {total} kavitayen — sorted by popularity
                    </p>
                </section>

                {/* Category Tabs */}
                <nav
                    className="flex flex-wrap gap-2 justify-center mb-10"
                    aria-label="Kavita categories"
                >
                    {categories.map((cat) => {
                        const active = category === cat.value;
                        return (
                            <Link
                                key={cat.value}
                                href={cat.value === "all" ? "/kavita" : `/kavita/category/${cat.value}`}
                                className="font-mono text-xs tracking-widest px-4 py-2 transition-all"
                                style={{
                                    border: `1px solid ${active ? "var(--kv-red, #c0392b)" : "var(--kv-border-mid)"}`,
                                    color: active ? "var(--kv-red, #c0392b)" : "var(--kv-text-muted)",
                                    background: active ? "rgba(192,57,43,0.08)" : "transparent",
                                }}
                                aria-current={active ? "page" : undefined}
                            >
                                {cat.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Grid */}
                {posts.length > 0 ? (
                    <>
                        <KavitaGrid posts={posts} />

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <nav className="flex justify-center items-center gap-3 mt-12 font-mono text-xs" aria-label="Pagination">
                                {page > 1 && (
                                    <Link
                                        href={`/kavita/category/${category}?page=${page - 1}`}
                                        className="flex items-center gap-1 px-3 py-2 transition-all"
                                        style={{ border: "1px solid var(--kv-border-mid)", color: "var(--kv-text-muted)" }}
                                    >
                                        <ChevronLeft size={14} /> prev
                                    </Link>
                                )}

                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                    <Link
                                        key={p}
                                        href={`/kavita/category/${category}?page=${p}`}
                                        className="w-9 h-9 flex items-center justify-center transition-all"
                                        style={{
                                            border: `1px solid ${p === page ? "var(--kv-red, #c0392b)" : "var(--kv-border-mid)"}`,
                                            color: p === page ? "var(--kv-red, #c0392b)" : "var(--kv-text-muted)",
                                        }}
                                        aria-current={p === page ? "page" : undefined}
                                    >
                                        {p}
                                    </Link>
                                ))}

                                {page < totalPages && (
                                    <Link
                                        href={`/kavita/category/${category}?page=${page + 1}`}
                                        className="flex items-center gap-1 px-3 py-2 transition-all"
                                        style={{ border: "1px solid var(--kv-border-mid)", color: "var(--kv-text-muted)" }}
                                    >
                                        next <ChevronRight size={14} />
                                    </Link>
                                )}
                            </nav>
                        )}
                    </>
                ) : (
                    <div className="text-center py-24">
                        <div className="text-5xl mb-4">{meta.emoji}</div>
                        <p style={{ color: "var(--kv-text-muted)" }}>No {category} kavita yet. Check back soon!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
