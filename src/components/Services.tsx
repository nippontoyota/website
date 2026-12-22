"use client";

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/card';

const ESSENTIAL_SERVICES = [
  {
    id: 1,
    title: 'Toyota Q Service',
    desc: 'Express bay maintenance and genuine Toyota parts.',
    image: '/q-service.png',
    href: '/service',
    fitClass: 'object-cover',
  },
  {
    id: 2,
    title: 'T-Care Solutions',
    desc: 'Extended warranties, service plans, and 24/7 roadside help.',
    image: '/t-care.png',
    href: '/t-care',
    fitClass: 'object-cover',
  },
  {
    id: 3,
    title: 'Toyota i-Connect',
    desc: 'Remote controls, vehicle health, and live alerts.',
    image: '/i-connect.png',
    href: '/i-connect',
    fitClass: 'object-cover',
  },
];

export default function Services() {
  return (
    <section className="bg-[#f8f9fb] py-10 sm:py-12 border-t border-zinc-100">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#18181b]">
              Ownership Services
            </h2>
          </div>
          <Link
            href="/service"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 hover:text-[#e30a1e] transition-colors"
          >
            <span>All service options</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ESSENTIAL_SERVICES.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link href={service.href} className="block h-full">
                <Card className="group h-full flex flex-col overflow-hidden border-zinc-200/80 hover:border-zinc-300 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_14px_32px_-10px_rgba(15,23,42,0.1)] transition-all duration-300">
                  <div className="relative w-full aspect-[1717/916] overflow-hidden bg-zinc-100">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className={`${service.fitClass} group-hover:scale-[1.03] transition-transform duration-500 ease-out`}
                    />
                  </div>

                  <div className="p-4 flex flex-col flex-1 bg-white">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-display text-base font-semibold text-[#18181b] tracking-tight">
                        {service.title}
                      </h3>
                      <ArrowRight size={14} className="text-zinc-400 group-hover:text-[#e30a1e] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                    <p className="text-[13px] text-zinc-600 leading-snug">
                      {service.desc}
                    </p>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
