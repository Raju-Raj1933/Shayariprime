"use client";

import { useState } from "react";

interface FAQItem {
    question: string;
    answer: string;
}

interface FAQSectionProps {
    faqs: FAQItem[];
    variant?: "shayari" | "kavita";
}

export default function FAQSection({ faqs, variant = "shayari" }: FAQSectionProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

    const isKavita = variant === "kavita";

    return (
        <section
            className="max-w-4xl mx-auto px-4 py-12"
            aria-labelledby="faq-heading"
        >
            {/* JSON-LD FAQPage Schema */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "FAQPage",
                        "mainEntity": faqs.map((faq) => ({
                            "@type": "Question",
                            "name": faq.question,
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": faq.answer,
                            },
                        })),
                    }),
                }}
            />

            {/* Heading */}
            <div className="text-center mb-10">
                <p className="text-3xl mb-3">❓</p>
                <h2
                    id="faq-heading"
                    className="text-2xl sm:text-3xl font-bold mb-2"
                    style={{
                        color: isKavita ? "var(--kv-text, #1a1a1a)" : "var(--color-text, #e9d5ff)",
                    }}
                >
                    अक्सर पूछे जाने वाले सवाल (FAQ)
                </h2>
                <p
                    className="text-sm"
                    style={{
                        color: isKavita ? "var(--kv-text-muted, #666)" : "var(--color-text-muted, #a78bfa)",
                    }}
                >
                    Frequently Asked Questions about Shayari, Kavita & Shayariprime
                </p>
            </div>

            {/* Accordion */}
            <div className="space-y-3">
                {faqs.map((faq, i) => {
                    const isOpen = openIndex === i;
                    return (
                        <div
                            key={i}
                            className="rounded-xl overflow-hidden transition-all duration-300"
                            style={{
                                border: `1px solid ${isKavita
                                    ? (isOpen ? "var(--kv-red, #c0392b)" : "var(--kv-border-mid, #ddd)")
                                    : (isOpen ? "rgba(124,58,237,0.5)" : "rgba(124,58,237,0.15)")
                                    }`,
                                background: isKavita
                                    ? (isOpen ? "rgba(192,57,43,0.04)" : "var(--kv-bg-card, #fff)")
                                    : (isOpen ? "rgba(124,58,237,0.08)" : "rgba(124,58,237,0.03)"),
                            }}
                        >
                            <button
                                onClick={() => toggle(i)}
                                className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer transition-colors"
                                aria-expanded={isOpen}
                                aria-controls={`faq-answer-${i}`}
                            >
                                <span
                                    className="text-sm sm:text-base font-medium pr-4"
                                    style={{
                                        color: isKavita
                                            ? (isOpen ? "var(--kv-red, #c0392b)" : "var(--kv-text, #1a1a1a)")
                                            : (isOpen ? "#c084fc" : "var(--color-text, #e9d5ff)"),
                                    }}
                                >
                                    {faq.question}
                                </span>
                                <span
                                    className="text-lg flex-shrink-0 transition-transform duration-300"
                                    style={{
                                        transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                                        color: isKavita
                                            ? "var(--kv-red, #c0392b)"
                                            : "rgba(124,58,237,0.6)",
                                    }}
                                >
                                    +
                                </span>
                            </button>

                            <div
                                id={`faq-answer-${i}`}
                                className="overflow-hidden transition-all duration-300"
                                style={{
                                    maxHeight: isOpen ? "500px" : "0px",
                                    opacity: isOpen ? 1 : 0,
                                }}
                            >
                                <p
                                    className="px-5 pb-4 text-sm leading-relaxed"
                                    style={{
                                        color: isKavita
                                            ? "var(--kv-text-sub, #555)"
                                            : "var(--color-text-muted, #a78bfa)",
                                    }}
                                >
                                    {faq.answer}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
