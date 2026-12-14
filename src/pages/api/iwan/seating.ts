import type { APIRoute } from "astro";
import { fetchBackendApi } from "../../../lib/apiHelper";

export const prerender = false;

export const PUT: APIRoute = async ({ request }) => {
    try {
        const body = await request.text();
        return await fetchBackendApi("/api/iwan/seating", {
            method: "PUT",
            body,
        });
    } catch (e) {
        return new Response(
            JSON.stringify({ ok: false, error: "Seating Sync Error", details: String(e) }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
};

export const DELETE: APIRoute = async ({ request }) => {
    try {
        const body = await request.text();
        return await fetchBackendApi("/api/iwan/seating", {
            method: "DELETE",
            body,
        });
    } catch (e) {
        return new Response(
            JSON.stringify({ ok: false, error: "Seating Clear Error", details: String(e) }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
};
