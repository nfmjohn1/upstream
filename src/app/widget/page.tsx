import { notFound } from "next/navigation";

/**
 * /widget (without slug) — no lodge specified, show 404.
 * The actual widget lives at /widget/[slug].
 */
export default function WidgetIndexPage() {
  notFound();
}
