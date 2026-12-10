import { getBannerImages } from "@/components/Banner/banner-assets.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getBannerImages(), {
    headers: { "Cache-Control": "no-store" },
  });
}
