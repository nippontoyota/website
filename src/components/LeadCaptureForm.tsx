"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, Check, Loader2, X } from 'lucide-react';
import { useLeadStore } from '@/store/useLeadStore';
import { Button } from '@/components/ui/button';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import TestDrivePipeline from './TestDrivePipeline';
import ExchangePipeline from './ExchangePipeline';
import BrochurePipeline from './BrochurePipeline';
import PriceListPipeline from './PriceListPipeline';

import { cars } from './Vehicles';
const TOYOTA_MODELS = cars.map(c => c.name);

function formatOptionLabel(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((w) => (/^[0-9]+$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ');
}

const SERVICE_OPTIONS = [
  "GENERAL SERVICE",
  "BODY & PAINT REPAIR",
  "MAINTENANCE PACKAGE",
  "EXTENDED WARRANTY",
  "ROADSIDE ASSISTANCE",
  "OTHER SERVICE"
];

interface LeadCaptureFormProps {
  onSuccess?: () => void;
  standalone?: boolean;
  theme?: 'light' | 'dark';
  submitLabel?: string;
}

export default function LeadCaptureForm({
  onSuccess,
  standalone = false,
  theme = 'light',
  submitLabel = 'Request Callback',
}: LeadCaptureFormProps) {
  const isDark = theme === 'dark';
  const { prefilledModel, closeModal, intent } = useLeadStore();
  const [inquiryType, setInquiryType] = useState<'SALES' | 'SERVICE'>(intent === 'SERVICE' ? 'SERVICE' : 'SALES');
  const [formData, setFormData] = useState({ name: '', phone: '', model: prefilledModel || '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (intent === 'TEST_DRIVE' && !standalone) {
    return (
      <div className="w-full bg-[#050505] backdrop-blur-2xl p-6 md:p-8 relative overflow-hidden rounded-none border border-white/10 shadow-2xl h-full flex flex-col">
        <button onClick={closeModal} className="absolute top-4 right-4 md:top-8 md:right-8 text-white/40 hover:text-white transition-colors z-[100]">
          <X size={32} strokeWidth={1} />
        </button>
        <TestDrivePipeline />
      </div>
    );
  }

  if (intent === 'EXCHANGE' && !standalone) {
    return (
      <div className="w-full bg-[#050505] backdrop-blur-2xl p-6 md:p-8 relative overflow-hidden rounded-none border border-white/10 shadow-2xl h-full flex flex-col">
        <button onClick={closeModal} className="absolute top-4 right-4 md:top-8 md:right-8 text-white/40 hover:text-white transition-colors z-[100]">
          <X size={32} strokeWidth={1} />
        </button>
        <ExchangePipeline />
      </div>
    );
  }

  if (intent === 'BROCHURE' && !standalone) {
    return (
      <div className="w-full bg-[#050505] backdrop-blur-2xl p-6 md:p-8 relative overflow-hidden rounded-none border border-white/10 shadow-2xl h-full flex flex-col">
        <BrochurePipeline />
      </div>
    );
  }

  if (intent === 'PRICE_LIST' && !standalone) {
    return (
      <div className="w-full bg-[#050505] backdrop-blur-2xl p-6 md:p-8 relative overflow-hidden rounded-none border border-white/10 shadow-2xl h-full flex flex-col">
        <PriceListPipeline />
      </div>
    );
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const payload = {
        leadType: inquiryType,
        name: formData.name,
        phone: formData.phone,
        targetCar: formData.model || '-',
        location: '-',
        currentCar: '-',
        extraInfo: '-'
      };

      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Submission failed');
      
      setStatus('success');
      setFormData({ name: '', phone: '', model: '' });
      if (onSuccess) onSuccess();
      
      if (!standalone) {
        setTimeout(() => {
          closeModal();
          setStatus('idle');
        }, 3000);
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div
      className={`w-full relative ${
        standalone
          ? ''
          : 'bg-white rounded-3xl p-6 sm:p-8 shadow-2xl ring-1 ring-black/[0.06]'
      }`}
    >
      {!standalone && (
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-[#f4f4f6] hover:bg-[#eaecef] flex items-center justify-center text-zinc-600 hover:text-[#1d1d1f] transition-colors z-[60] cursor-pointer"
        >
          <X size={18} strokeWidth={1.75} />
        </button>
      )}

      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-14 text-center"
          >
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
                isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <CheckCircle2 size={28} />
            </div>
            <h3 className={`text-xl font-medium mb-1.5 ${isDark ? 'text-white' : 'text-[#1d1d1f]'}`}>
              Request Received
            </h3>
            <p className={`text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              A Toyota specialist will reach out shortly.
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {!standalone && (
              <div className="mb-2 pr-10">
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1d1d1f]">
                  Request Callback
                </h3>
                <p className="text-zinc-700 text-sm mt-1">
                  Connect with our Toyota specialists today.
                </p>
              </div>
            )}

            {/* Framer Motion Shared-Layout Inquiry Toggle */}
            <SegmentedTabs
              layoutId={standalone ? 'lead-standalone-inquiry' : 'lead-modal-inquiry'}
              theme={theme}
              value={inquiryType}
              onChange={(val) => {
                setInquiryType(val);
                setFormData({ ...formData, model: '' });
              }}
              className="w-full grid grid-cols-2"
              options={[
                { value: 'SALES', label: 'Sales Inquiry' },
                { value: 'SERVICE', label: 'Service Support' },
              ]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name Input */}
              <div>
                <label
                  className={`block text-xs font-medium mb-1.5 ${
                    isDark ? 'text-zinc-300' : 'text-zinc-700'
                  }`}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors border ${
                    isDark
                      ? 'bg-[#222227] focus:bg-[#27272e] border-zinc-700/80 focus:border-zinc-400 text-white placeholder-zinc-400'
                      : 'bg-[#f6f6f8] focus:bg-white border-transparent focus:border-zinc-300 text-[#1d1d1f] placeholder-zinc-500'
                  }`}
                  placeholder="Enter your name"
                />
              </div>

              {/* Phone Input */}
              <div>
                <label
                  className={`block text-xs font-medium mb-1.5 ${
                    isDark ? 'text-zinc-300' : 'text-zinc-700'
                  }`}
                >
                  Mobile Number
                </label>
                <div
                  className={`flex items-center gap-2.5 rounded-xl px-4 border transition-colors ${
                    isDark
                      ? 'bg-[#222227] focus-within:bg-[#27272e] border-zinc-700/80 focus-within:border-zinc-400'
                      : 'bg-[#f6f6f8] focus-within:bg-white border-transparent focus-within:border-zinc-300'
                  }`}
                >
                  <span
                    className={`text-sm font-medium pr-2.5 border-r select-none shrink-0 ${
                      isDark ? 'text-zinc-300 border-zinc-700' : 'text-zinc-700 border-zinc-200'
                    }`}
                  >
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Please enter a valid 10-digit phone number"
                    value={formData.phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 10) {
                        setFormData({ ...formData, phone: val });
                      }
                    }}
                    className={`w-full bg-transparent py-3 text-sm outline-none ${
                      isDark ? 'text-white placeholder-zinc-400' : 'text-[#1d1d1f] placeholder-zinc-500'
                    }`}
                    placeholder="98765 43210"
                  />
                </div>
              </div>
            </div>

            {/* Clean In-House Model / Service Dropdown */}
            <div className="relative">
              <label
                className={`block text-xs font-medium mb-1.5 ${
                  isDark ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                {inquiryType === 'SALES' ? 'Preferred Model' : 'Service Needed'}
              </label>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`w-full rounded-xl px-4 py-3 flex justify-between items-center text-left text-sm transition-colors cursor-pointer border ${
                  isDark
                    ? 'bg-[#222227] hover:bg-[#27272e] border-zinc-700/80'
                    : 'bg-[#f6f6f8] hover:bg-[#efeff3] border-transparent'
                }`}
              >
                <span
                  className={
                    formData.model
                      ? isDark
                        ? 'text-white font-medium'
                        : 'text-[#1d1d1f] font-medium'
                      : isDark
                      ? 'text-zinc-400'
                      : 'text-zinc-600'
                  }
                >
                  {formData.model
                    ? formatOptionLabel(formData.model)
                    : inquiryType === 'SALES'
                    ? 'Select a model'
                    : 'Select service type'}
                </span>
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    isDark ? 'text-zinc-300' : 'text-zinc-700'
                  } ${isDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isDropdownOpen && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsDropdownOpen(false)}
                />
              )}
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className={`absolute left-0 right-0 bottom-full mb-2 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.32)] z-50 overflow-hidden p-1.5 border ${
                      isDark
                        ? 'bg-[#222227] border-zinc-700'
                        : 'bg-white border-zinc-200/80'
                    }`}
                  >
                    <div className="max-h-60 overflow-y-auto">
                      {(inquiryType === 'SALES' ? TOYOTA_MODELS : SERVICE_OPTIONS).map((model) => {
                        const isSelected = formData.model === model;
                        return (
                          <button
                            key={model}
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, model });
                              setIsDropdownOpen(false);
                            }}
                            className={`w-full px-3.5 py-2.5 rounded-xl text-sm text-left cursor-pointer transition-colors flex items-center justify-between ${
                              isSelected
                                ? isDark
                                  ? 'bg-zinc-800 text-white font-medium'
                                  : 'bg-[#f4f4f7] text-[#1d1d1f] font-medium'
                                : isDark
                                ? 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                                : 'text-zinc-700 hover:bg-[#f8f8fa] hover:text-[#1d1d1f]'
                            }`}
                          >
                            <span>{formatOptionLabel(model)}</span>
                            {isSelected && <Check size={14} className="text-[#e30a1e]" />}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Submit Button */}
            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={status === 'submitting'}
                className={isDark ? 'w-full shadow-none' : 'w-full'}
              >
                {status === 'submitting' ? (
                  <Loader2 size={18} className="animate-spin text-white/80" />
                ) : (
                  <>
                    <span>{submitLabel}</span>
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </>
                )}
              </Button>
            </div>

            {status === 'error' && (
              <p className="text-[#ff4d5a] text-xs text-center">Something went wrong. Please try again.</p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
