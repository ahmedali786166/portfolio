import { createFileRoute } from "@tanstack/react-router";
import { clientIp, rateLimit, visitorHash } from "../../backend/auth";
import { recordAnalyticsEvent } from "../../backend/repository";
import { SITE_URL } from "../../lib/content";

const allowedTypes = new Set(["page_view", "project_view"]);

export const Route = createFileRoute("/api/track")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          if (!rateLimit(`track:${clientIp()}`, 120, 60 * 1000)) {
            return new Response(null, { status: 204 });
          }
          const raw = await request.text();
          if (!raw || raw.length > 2000) return new Response(null, { status: 204 });
          const body = JSON.parse(raw) as { type?: unknown; path?: unknown };
          const type = String(body.type ?? "");
          const path = String(body.path ?? "").slice(0, 300);
          if (!allowedTypes.has(type) || !path.startsWith("/")) {
            return new Response(null, { status: 204 });
          }

          const referer = request.headers.get("referer") ?? "";
          let referrerHost = "";
          try {
            const url = new URL(referer);
            if (!referer.startsWith(SITE_URL)) referrerHost = url.hostname.slice(0, 120);
          } catch {
            referrerHost = "";
          }

          await recordAnalyticsEvent({
            type,
            path,
            referrerHost,
            visitorHash: await visitorHash(),
          });
        } catch {
          // Never surface analytics errors.
        }
        return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
      },
    },
  },
});
