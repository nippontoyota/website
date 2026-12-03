import React from 'react';
import Image from 'next/image';
import { SocialPlatform } from '@/lib/types/admin';

interface SocialIconProps {
  platform: SocialPlatform | string;
  className?: string;
  size?: number;
}

const SOCIAL_ASSET_MAP: Partial<Record<SocialPlatform, string>> = {
  instagram: '/assets/ig.png',
  facebook: '/assets/fb.webp',
  youtube: '/assets/yt.png',
  whatsapp: '/assets/whatsapp.png',
  x: '/assets/x.png',
  linkedin: '/assets/linkedin.webp',
};

export const PLATFORM_CONFIG: Record<
  SocialPlatform,
  {
    name: string;
    brandColor: string;
    brandBg: string;
    placeholder: string;
    prefix: string;
  }
> = {
  instagram: {
    name: 'Instagram',
    brandColor: '#E1306C',
    brandBg: 'bg-[#E1306C]/10 text-[#E1306C] border-[#E1306C]/30',
    placeholder: 'https://www.instagram.com/nippon.toyota/',
    prefix: '@',
  },
  facebook: {
    name: 'Facebook',
    brandColor: '#1877F2',
    brandBg: 'bg-[#1877F2]/10 text-[#1877F2] border-[#1877F2]/30',
    placeholder: 'https://www.facebook.com/nipponkerala/',
    prefix: '',
  },
  youtube: {
    name: 'YouTube',
    brandColor: '#FF0000',
    brandBg: 'bg-[#FF0000]/10 text-[#FF0000] border-[#FF0000]/30',
    placeholder: 'https://www.youtube.com/@NipponToyotaKerala',
    prefix: '@',
  },
  whatsapp: {
    name: 'WhatsApp',
    brandColor: '#25D366',
    brandBg: 'bg-[#25D366]/10 text-[#25D366] border-[#25D366]/30',
    placeholder: 'https://wa.me/919946101111',
    prefix: '+91 ',
  },
  x: {
    name: 'X (Twitter)',
    brandColor: '#000000',
    brandBg: 'bg-zinc-500/10 text-white border-zinc-500/30',
    placeholder: 'https://x.com/nippontoyota',
    prefix: '@',
  },
  linkedin: {
    name: 'LinkedIn',
    brandColor: '#0A66C2',
    brandBg: 'bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/30',
    placeholder: 'https://www.linkedin.com/company/nippon-toyota/',
    prefix: '',
  },
  threads: {
    name: 'Threads',
    brandColor: '#000000',
    brandBg: 'bg-zinc-500/10 text-white border-zinc-500/30',
    placeholder: 'https://www.threads.net/@nippon.toyota',
    prefix: '@',
  },
  custom: {
    name: 'Website / Link',
    brandColor: '#eb0a1e',
    brandBg: 'bg-[#eb0a1e]/10 text-[#eb0a1e] border-[#eb0a1e]/30',
    placeholder: 'https://example.com',
    prefix: '',
  },
};

export default function SocialIcon({ platform, className = '', size = 20 }: SocialIconProps) {
  const norm = (platform || '').toLowerCase() as SocialPlatform;
  const assetSrc = SOCIAL_ASSET_MAP[norm];

  if (assetSrc) {
    const label = PLATFORM_CONFIG[norm]?.name || platform;
    return (
      <Image
        src={assetSrc}
        alt={label}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 ${className}`}
        unoptimized
      />
    );
  }

  if (norm === 'threads') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        <path d="M19.25 12.048c0 4.223-3.265 7.648-7.25 7.648-4.103 0-7.25-3.376-7.25-7.696 0-4.32 3.147-7.696 7.25-7.696 3.654 0 6.442 2.723 7.087 6.368h-2.186c-.57-2.483-2.47-4.32-4.901-4.32-2.894 0-5.163 2.443-5.163 5.648 0 3.205 2.269 5.648 5.163 5.648 2.25 0 4.143-1.488 4.823-3.6h-4.823v-2.048h7.25z" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
