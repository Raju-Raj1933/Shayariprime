import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: [
                    "/dashboard",
                    "/my-dashboard",
                    "/add-post",
                    "/api/",
                    "/admin/",
                    "/verify",
                    "/verify-email",
                    "/forgot-password",
                    "/reset-password",
                    "/login",
                ],
            },
        ],
        sitemap: "https://www.shayariprime.com/sitemap.xml",
        host: "https://www.shayariprime.com",
    };
}
