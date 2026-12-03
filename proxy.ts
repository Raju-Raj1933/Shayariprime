import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
    const { pathname, searchParams } = req.nextUrl;

    // ── 301 Redirects: legacy query-based category URLs → path-based ──
    const category = searchParams.get("category");
    if (category) {
        // Homepage /?category=sad → /category/sad
        if (pathname === "/") {
            const newUrl = req.nextUrl.clone();
            newUrl.searchParams.delete("category");
            newUrl.pathname = category === "all" ? "/" : `/category/${category}`;
            newUrl.search = newUrl.searchParams.toString() ? `?${newUrl.searchParams.toString()}` : "";
            return NextResponse.redirect(newUrl, 301);
        }

        // Kavita /kavita?category=sad → /kavita/category/sad
        if (pathname === "/kavita") {
            const newUrl = req.nextUrl.clone();
            newUrl.searchParams.delete("category");
            newUrl.pathname = category === "all" ? "/kavita" : `/kavita/category/${category}`;
            newUrl.search = newUrl.searchParams.toString() ? `?${newUrl.searchParams.toString()}` : "";
            return NextResponse.redirect(newUrl, 301);
        }
    }

    // ── Auth guards ───────────────────────────────────────────────────
    // Detect which NextAuth v5 session cookie is actually present on the request
    // (http://localhost uses authjs.session-token even in production builds,
    // while https:// production uses __Secure-authjs.session-token).
    const hasSecureCookie =
        req.cookies.has("__Secure-authjs.session-token") ||
        req.cookies.has("__Secure-authjs.session-token.0");
    const hasPlainCookie =
        req.cookies.has("authjs.session-token") ||
        req.cookies.has("authjs.session-token.0");

    const readSessionToken = async (useSecureCookie: boolean) => {
        const cookieName = useSecureCookie
            ? "__Secure-authjs.session-token"
            : "authjs.session-token";
        return getToken({
            req,
            secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
            secureCookie: useSecureCookie,
            cookieName,
            salt: cookieName,
        });
    };

    let token = hasSecureCookie ? await readSessionToken(true) : null;
    if (!token && hasPlainCookie) {
        token = await readSessionToken(false);
    }

    const isLoggedIn = !!token;
    const isAdmin = token?.role === "admin";

    // Admin-only routes
    if (pathname.startsWith("/dashboard")) {
        if (!isLoggedIn) {
            return NextResponse.redirect(
                new URL("/login?error=Please+login+to+continue", req.url)
            );
        }
        if (!isAdmin) {
            return NextResponse.redirect(
                new URL("/login?error=Access+Denied%3A+Admin+only+area", req.url)
            );
        }
    }

    // Any logged-in user routes
    if (
        pathname.startsWith("/my-dashboard") ||
        pathname.startsWith("/add-post")
    ) {
        if (!isLoggedIn) {
            return NextResponse.redirect(
                new URL("/login?error=Please+login+to+continue", req.url)
            );
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/kavita",
        "/dashboard/:path*",
        "/add-post/:path*",
        "/my-dashboard/:path*",
    ],
};
