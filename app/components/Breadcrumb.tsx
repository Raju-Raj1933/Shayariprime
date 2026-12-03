import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface BreadcrumbProps {
    items: BreadcrumbItem[];
    /** "shayari" = purple theme (default), "kavita" = monochrome BW theme */
    variant?: "shayari" | "kavita";
}

const BASE_URL = "https://www.shayariprime.com";

/**
 * Renders an accessible breadcrumb trail with clickable links.
 * Also emits JSON-LD BreadcrumbList schema for Google.
 * Supports both purple (shayari) and monochrome (kavita) themes.
 */
export default function Breadcrumb({ items, variant = "shayari" }: BreadcrumbProps) {
    const isKavita = variant === "kavita";

    const allItems = [{ label: "Home", href: "/" }, ...items];

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: allItems.map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: item.label,
            item: item.href ? `${BASE_URL}${item.href}` : undefined,
        })),
    };

    // Theme tokens
    const mutedColor = isKavita ? "var(--kv-text-muted)" : "var(--color-text-muted)";
    const activeColor = isKavita ? "var(--kv-text-sub)" : "#a78bfa";
    const hoverClass = isKavita
        ? "hover:text-white transition-colors"
        : "hover:text-purple-300 transition-colors";

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs flex-wrap mb-4">
                {/* Home — always a clickable link */}
                <Link
                    href="/"
                    className={`flex items-center gap-1 ${hoverClass}`}
                    style={{ color: mutedColor }}
                    aria-label="Home"
                >
                    <Home size={12} />
                    <span>Home</span>
                </Link>

                {items.map((item, idx) => {
                    const isLast = idx === items.length - 1;
                    return (
                        <span key={idx} className="flex items-center gap-1">
                            <ChevronRight
                                size={12}
                                style={{ color: mutedColor, opacity: 0.5 }}
                            />
                            {item.href && !isLast ? (
                                // Middle items — always clickable links
                                <Link
                                    href={item.href}
                                    className={hoverClass}
                                    style={{ color: mutedColor }}
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                // Last item — current page, not a link
                                <span
                                    aria-current="page"
                                    style={{ color: activeColor }}
                                    className="font-medium truncate max-w-[200px]"
                                >
                                    {item.label}
                                </span>
                            )}
                        </span>
                    );
                })}
            </nav>
        </>
    );
}
