"use client";

import { Toaster } from "react-hot-toast";

/**
 * Client-side Toaster wrapper.
 * 
 * Next.js 16 (Turbopack) does not allow `dynamic({ ssr: false })` in Server Components.
 * Instead, we extract the Toaster into its own Client Component that can be imported
 * directly into the root layout (which is a Server Component).
 */
export default function ClientToaster() {
    return (
        <Toaster
            position="bottom-right"
            toastOptions={{
                style: {
                    background: "#1a1030",
                    color: "#f0e6ff",
                    border: "1px solid rgba(124,58,237,0.3)",
                    borderRadius: "12px",
                    fontSize: "0.875rem",
                },
                success: { iconTheme: { primary: "#7c3aed", secondary: "#f0e6ff" } },
                error: { iconTheme: { primary: "#ec4899", secondary: "#f0e6ff" } },
            }}
        />
    );
}
