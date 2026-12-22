"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import LeadCaptureForm from "./LeadCaptureForm";
import type { SiteContentConfig } from "@/lib/types/admin";
import { DEFAULT_SITE_CONTENT } from "@/lib/defaultSiteContent";
import { fetchPublicStore, getCachedPublicStore } from "@/lib/publicStoreClient";

export default function LeadForm({
  initialCallbackContent,
}: {
  initialCallbackContent?: SiteContentConfig["callback"];
}) {
  const [content, setContent] = useState<SiteContentConfig["callback"]>(
    () =>
      initialCallbackContent ??
      getCachedPublicStore()?.siteContent?.callback ??
      DEFAULT_SITE_CONTENT.callback
  );

  useEffect(() => {
    if (initialCallbackContent) return;
    fetchPublicStore().then((data) => {
      if (data?.siteContent?.callback) {
        setContent(data.siteContent.callback);
      }
    });
  }, [initialCallbackContent]);

  const telHref = `tel:${content.phone.replace(/[^+\d]/g, "")}`;

  return (
    <section
      className="bg-[#16161a] text-white py-12 sm:py-14 border-t border-white/[0.06]"
      id="lead-form"
    >
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Dealership Desk Info */}
        <div className="lg:col-span-5 lg:pt-1">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-white leading-tight">
            {content.heading}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
            {content.subheadline}
          </p>

          <dl className="mt-6 pt-5 border-t border-zinc-800 space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
              <div>
                <dt className="sr-only">Sales Desk</dt>
                <dd className="text-white font-medium tabular-nums">
                  <a href={telHref} className="hover:text-zinc-300 transition-colors">
                    {content.phone}
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
              <div>
                <dt className="sr-only">Showroom Hours</dt>
                <dd className="text-zinc-300">{content.hours}</dd>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
              <div>
                <dt className="sr-only">Locations</dt>
                <dd>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white font-medium transition-colors"
                  >
                    {content.branchesLabel}
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                  </Link>
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7">
          <LeadCaptureForm standalone theme="dark" submitLabel={content.ctaLabel} />
        </div>
      </div>
    </section>
  );
}
