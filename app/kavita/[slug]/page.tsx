import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Eye, Calendar, User } from "lucide-react";
import {
    fetchPost,
    fetchRelatedPosts,
    fetchAdjacentPosts,
    fetchAllSlugs,
} from "@/app/actions/postActions";
import Breadcrumb from "@/app/components/Breadcrumb";
import RelatedPosts from "@/app/components/RelatedPosts";
import PrevNextNav from "@/app/components/PrevNextNav";
import KavitaDetailClient from "@/app/components/KavitaDetailClient";

const BASE_URL = "https://www.shayariprime.com";

const categoryConfig = {
    sad: { label: "दर्द / Sad", emoji: "💔", className: "badge-sad", slug: "sad" },
    romantic: { label: "रोमांस / Romantic", emoji: "🌹", className: "badge-romantic", slug: "romantic" },
    motivational: { label: "प्रेरणा / Motivational", emoji: "✨", className: "badge-motivational", slug: "motivational" },
    mix: { label: "शुभकामना / Mix", emoji: "🎉", className: "badge-mix", slug: "mix" },
};

export async function generateStaticParams() {
    const slugs = await fetchAllSlugs();
    return slugs
        .filter((s) => s.type === "kavita")
        .map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const post = await fetchPost(slug);

    if (!post || post.status !== "approved" || post.type !== "kavita") {
        return { title: "Kavita Not Found | Shayariprime" };
    }

    const description =
        post.metaDescription ||
        post.content.replace(/\n/g, " ").trim().substring(0, 155);
    const canonicalUrl = `${BASE_URL}/kavita/${slug}`;

    const rawTitle = post.seoTitle || `${post.title} | ${post.category} Kavita | ShayariPrime`;

    return {
        title: /shayariprime/i.test(rawTitle) ? { absolute: rawTitle } : rawTitle,
        description,
        keywords: post.metaKeywords || [
            post.title,
            post.category,
            `${post.category} kavita`,
            `${post.category} kavita in hindi`,
            "kavita in hindi",
            "hindi poetry",
            "shayariprime",
        ].join(", "),
        alternates: { canonical: canonicalUrl },
        openGraph: {
            type: "article",
            title: post.title,
            description,
            url: canonicalUrl,
            images: [{ url: post.image, width: 800, height: 600, alt: post.title }],
            siteName: "Shayariprime",
            locale: "hi_IN",
            publishedTime: post.createdAt,
        },
        twitter: {
            card: "summary_large_image",
            title: post.title,
            description,
            images: [post.image],
            site: "@shayariprime",
        },
        robots: { index: true, follow: true },
    };
}

export const revalidate = 300;

export default async function KavitaDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const post = await fetchPost(slug);

    if (!post || post.status !== "approved" || post.type !== "kavita") {
        notFound();
    }

    const cat = categoryConfig[post.category as keyof typeof categoryConfig] ?? categoryConfig.sad;

    const [related, adjacent] = await Promise.all([
        fetchRelatedPosts(slug, post.category, "kavita", 4),
        fetchAdjacentPosts(slug, post.createdAt, "kavita"),
    ]);

    const canonicalUrl = `${BASE_URL}/kavita/${slug}`;
    const publishDate = new Date(post.createdAt).toLocaleDateString("hi-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    const publishDateISO = new Date(post.createdAt).toISOString();
    const authorName = (post.author as { name?: string } | null)?.name ?? "Shayariprime";

    const articleJsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.metaDescription || post.content.replace(/\n/g, " ").trim().substring(0, 155),
        image: post.image,
        url: canonicalUrl,
        datePublished: publishDateISO,
        dateModified: post.updatedAt || publishDateISO,
        author: { "@type": "Person", name: authorName },
        publisher: { "@type": "Organization", name: "Shayariprime", url: BASE_URL },
        inLanguage: "hi",
        keywords: post.metaKeywords || post.category,
        mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    };

    return (
        /* ── Kota Factory Black & White wrapper ─────────────────────── */
        <div className="kavita-bw">
            {/* Article JSON-LD — breadcrumb JSON-LD is emitted by <Breadcrumb /> below */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
            />

            <div className="max-w-3xl mx-auto px-4 py-8">

                {/* Breadcrumb — clickable links, monochrome kavita theme */}
                <Breadcrumb
                    variant="kavita"
                    items={[
                        { label: "Kavita", href: "/kavita" },
                        { label: cat.label, href: `/kavita/category/${cat.slug}` },
                        { label: post.title },
                    ]}
                />

                {/* ── Main Article ─────────────────────────────────────────── */}
                <article>

                    {/* Featured Image — monochrome border */}
                    <div className="card-image-gradient-border rounded-2xl overflow-hidden mb-6">
                        <div
                            className="relative rounded-[14px] overflow-hidden w-full"
                            style={{ aspectRatio: "400 / 360", background: "#000" }}
                        >
                            {/* Grayscale filter on image for BW feel */}
                            <Image
                                src={
                                    post.image?.includes("cloudinary.com")
                                        ? post.image.replace("/upload/", "/upload/w_768,c_fill,g_auto,f_auto,q_auto:good/")
                                        : post.image
                                }
                                alt={post.title}
                                fill
                                className="object-cover"
                                style={{ filter: "grayscale(0.7) contrast(1.1)" }}
                                sizes="(max-width: 768px) 100vw, 768px"
                                priority
                                unoptimized
                                fetchPriority="high"
                            />
                            {/* Dark overlay */}
                            <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.35)" }} />
                            {/* Watermark */}
                            <div
                                className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
                                aria-hidden="true"
                                style={{ zIndex: 10 }}
                            >
                                <span
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: 700,
                                        color: "rgba(255,255,255,0.7)",
                                        letterSpacing: "0.18em",
                                        transform: "rotate(-30deg)",
                                        whiteSpace: "nowrap",
                                        userSelect: "none",
                                        textTransform: "uppercase",
                                        background: "rgba(0,0,0,0.5)",
                                        padding: "4px 14px",
                                        borderRadius: "2px",
                                        border: "1px solid rgba(255,255,255,0.15)",
                                    }}
                                >
                                    shayariprime.com
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-3 mb-5 font-mono text-xs" style={{ color: "var(--kv-text-muted)" }}>
                        {/* Category — monochrome */}
                        <Link
                            href={`/kavita/category/${cat.slug}`}
                            className={`${cat.className} px-3 py-1 rounded-sm text-xs font-mono uppercase tracking-widest hover:opacity-80 transition-opacity`}
                            aria-label={`Category: ${cat.label}`}
                        >
                            § {cat.emoji} {cat.label}
                        </Link>

                        <span className="flex items-center gap-1">
                            <Calendar size={11} />
                            <time dateTime={publishDateISO}>{publishDate}</time>
                        </span>

                        <span className="flex items-center gap-1">
                            <Eye size={11} />
                            {post.views.toLocaleString()} reads
                        </span>

                        <span className="flex items-center gap-1">
                            <User size={11} />
                            <span>{authorName}</span>
                        </span>
                    </div>

                    {/* Title — h1 with red underline accent */}
                    <h1 className="kv-detail-h1 text-3xl sm:text-4xl font-bold mb-8 leading-tight">
                        {post.title}
                    </h1>

                    {/* ── Poem content — "blackboard" block ─────────────── */}
                    <div
                        className="kv-poem-block rounded-sm px-6 py-8 mb-6 relative overflow-hidden"
                    >
                        {/* Corner markers — like a chalkboard frame */}
                        <span className="absolute top-2 left-2 font-mono text-[10px]" style={{ color: "var(--kv-border-mid)" }}>┌─</span>
                        <span className="absolute top-2 right-2 font-mono text-[10px]" style={{ color: "var(--kv-border-mid)" }}>─┐</span>
                        <span className="absolute bottom-2 left-2 font-mono text-[10px]" style={{ color: "var(--kv-border-mid)" }}>└─</span>
                        <span className="absolute bottom-2 right-2 font-mono text-[10px]" style={{ color: "var(--kv-border-mid)" }}>─┘</span>

                        <blockquote className="kv-poem-text whitespace-pre-line text-center text-lg md:text-[18px]">
                            {post.content}
                        </blockquote>

                        {/* Attribution */}
                        <p
                            className="mt-6 text-right font-mono text-xs"
                            style={{ color: "var(--kv-text-muted)" }}
                        >
                            — shayariprime.com
                        </p>
                    </div>

                    {/* Meaning / Context paragraph — aids SEO word count */}
                    {post.meaning && (
                        <div
                            className="kv-meaning-block rounded-sm px-6 py-5 mb-6"
                            style={{
                                background: "rgba(255,255,255,0.03)",
                                borderLeft: "3px solid var(--kv-border-mid)",
                            }}
                        >
                            <h2
                                className="font-mono text-xs uppercase tracking-widest mb-3"
                                style={{ color: "var(--kv-text-muted)" }}
                            >
                                💡 इस कविता का अर्थ
                            </h2>
                            <p
                                className="text-sm leading-relaxed whitespace-pre-line"
                                style={{ color: "var(--kv-text-secondary, #b0b0b0)" }}
                            >
                                {post.meaning}
                            </p>
                        </div>
                    )}

                    {/* Social share */}
                    <KavitaDetailClient
                        postId={post._id}
                        postSlug={slug}
                        postTitle={post.title}
                        canonicalUrl={canonicalUrl}
                        metaDescription={
                            post.metaDescription ||
                            post.content.replace(/\n/g, " ").trim().substring(0, 155)
                        }
                    />
                </article>

                {/* Divider */}
                <div
                    className="my-10 flex items-center gap-3"
                >
                    <div className="h-px flex-1" style={{ background: "var(--kv-border)" }} />
                    <span className="font-mono text-xs" style={{ color: "var(--kv-text-muted)" }}>∿ ∿ ∿</span>
                    <div className="h-px flex-1" style={{ background: "var(--kv-border)" }} />
                </div>

                {/* Prev/Next nav */}
                <PrevNextNav prev={adjacent.prev} next={adjacent.next} type="kavita" />

                {/* Related — monochrome */}
                <RelatedPosts posts={related} heading="मिलती-जुलती कविताएँ" />

                {/* Back link */}
                <div className="mt-10 text-center">
                    <Link
                        href="/kavita"
                        className="font-mono text-xs uppercase tracking-widest px-5 py-2.5 transition-all"
                        style={{
                            border: "1px solid var(--kv-border-mid)",
                            color: "var(--kv-text-muted)",
                        }}
                    >
                        ← archive
                    </Link>
                </div>
            </div>
        </div>
    );
}
