"use client";

import { useState, Fragment } from 'react';
import {
  IndianRupee,
  Save,
  Calculator,
  ChevronDown,
  ChevronUp,
  Percent,
} from 'lucide-react';
import { VehicleModel, RegionalRTOConfig } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminButton, AdminPageHeader } from './AdminUI';

interface PricingManagerProps {
  initialVehicles: VehicleModel[];
  initialRtoConfig: RegionalRTOConfig;
}

export default function PricingManager({
  initialVehicles,
  initialRtoConfig,
}: PricingManagerProps) {
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);
  const [rtoConfig, setRtoConfig] = useState<RegionalRTOConfig>(initialRtoConfig);
  const [activeTab, setActiveTab] = useState<'matrix' | 'rto' | 'calculator'>('matrix');
  const [expandedVehicleId, setExpandedVehicleId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [calcVehicleId, setCalcVehicleId] = useState<string>(vehicles[0]?.id || 'innova-hycross');
  const [calcExShowroomLakhs, setCalcExShowroomLakhs] = useState<number>(18.92);
  const [calcDistrict, setCalcDistrict] = useState<string>('ernakulam');
  const [calcTenureYears, setCalcTenureYears] = useState<number>(7);
  const [calcInterestRate, setCalcInterestRate] = useState<number>(rtoConfig.emiInterestRate || 8.75);

  const selectedVehicle = vehicles.find((v) => v.id === calcVehicleId) || vehicles[0];

  const handleVehiclePriceChange = (id: string, field: 'basePrice' | 'exShowroomRange' | 'onRoadKochiRange', val: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: val } : v))
    );
  };

  const handleVariantPriceChange = (vehicleId: string, variantIndex: number, newPrice: string) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const nextVariants = [...v.variants];
        nextVariants[variantIndex] = { ...nextVariants[variantIndex], price: newPrice };
        return { ...v, variants: nextVariants };
      })
    );
  };

  const handleSaveVehicles = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'vehicles', vehicles }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save prices');
      toast.success('Vehicle prices saved');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRtoConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'rtoConfig', config: rtoConfig }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save RTO rules');
      toast.success('Kerala road tax & fee settings saved');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const calculateOnRoad = (exLakhs: number, isEV = false) => {
    const exRupees = exLakhs * 100000;
    let taxPercent = 21;
    if (isEV) {
      taxPercent = rtoConfig.evTaxPercent;
    } else {
      const slab = rtoConfig.taxSlabs.find(
        (s) => exLakhs >= s.minPriceLakhs && exLakhs < s.maxPriceLakhs
      );
      if (slab) taxPercent = slab.taxPercent;
    }
    const roadTax = (exRupees * taxPercent) / 100;
    const insurance = (exRupees * rtoConfig.defaultInsurancePercent) / 100;
    const tcs = exLakhs > 10 ? (exRupees * rtoConfig.tcsPercent) / 100 : 0;
    const fees = rtoConfig.registrationFee + rtoConfig.fastagFee + 1000;
    const totalOnRoadRupees = exRupees + roadTax + insurance + tcs + fees;
    const totalOnRoadLakhs = totalOnRoadRupees / 100000;

    const loanAmount = exRupees * 0.8;
    const monthlyRate = calcInterestRate / 12 / 100;
    const totalMonths = calcTenureYears * 12;
    const emi =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1);

    return {
      roadTax: Math.round(roadTax),
      taxPercent,
      insurance: Math.round(insurance),
      tcs: Math.round(tcs),
      fees: Math.round(fees),
      totalOnRoadLakhs: totalOnRoadLakhs.toFixed(2),
      monthlyEMI: Math.round(emi),
    };
  };

  const isSelectedCarEV = selectedVehicle?.category.includes('ev') || false;
  const breakdown = calculateOnRoad(calcExShowroomLakhs, isSelectedCarEV);

  const applyCalculatedRange = (vehicleId: string) => {
    const formatted = `₹${breakdown.totalOnRoadLakhs} Lakhs*`;
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, onRoadKochiRange: formatted } : v))
    );
    toast.success(`Updated On-Road estimate for ${selectedVehicle.name} (click Save Prices to publish)`);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pricing & Road Tax"
        description="Update showroom price ranges, Kerala MVD road tax slabs, and test on-road EMI quotes."
        actions={
          activeTab !== 'calculator' && (
            <AdminButton
              onClick={activeTab === 'matrix' ? handleSaveVehicles : handleSaveRtoConfig}
              disabled={saving}
            >
              <Save size={15} />
              <span>{saving ? 'Saving...' : activeTab === 'matrix' ? 'Save Prices' : 'Save Tax Rules'}</span>
            </AdminButton>
          )
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--adm-border)] overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'matrix'
              ? 'border-[#eb0a1e] text-[#eb0a1e]'
              : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
          }`}
        >
          <IndianRupee size={15} />
          <span>Model Prices ({vehicles.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rto')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'rto'
              ? 'border-[#eb0a1e] text-[#eb0a1e]'
              : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
          }`}
        >
          <Percent size={15} />
          <span>Kerala Tax & Fees</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('calculator')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'calculator'
              ? 'border-[#eb0a1e] text-[#eb0a1e]'
              : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
          }`}
        >
          <Calculator size={15} />
          <span>On-Road Calculator</span>
        </button>
      </div>

      {/* TAB 1: MODEL PRICES */}
      {activeTab === 'matrix' && (
        <div className="adm-surface rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--adm-border)] text-xs font-medium text-[var(--adm-fg-subtle)] bg-[var(--adm-surface-muted)]">
                  <th className="py-3 px-4">Model</th>
                  <th className="py-3 px-4">Starting Price</th>
                  <th className="py-3 px-4">Ex-Showroom Range</th>
                  <th className="py-3 px-4">On-Road Kochi Range</th>
                  <th className="py-3 px-4 text-right">Trims</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {vehicles.map((v) => {
                  const isExpanded = expandedVehicleId === v.id;

                  return (
                    <Fragment key={v.id}>
                      <tr className="hover:bg-[var(--adm-hover)] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-medium text-[var(--adm-fg)]">{v.name}</div>
                          <div className="text-xs text-[var(--adm-fg-subtle)] uppercase">
                            {v.category.slice(0, 3).join(' · ')}
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={v.basePrice}
                            onChange={(e) => handleVehiclePriceChange(v.id, 'basePrice', e.target.value)}
                            className="adm-input px-2.5 py-1.5 text-xs font-medium w-32"
                          />
                        </td>

                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={v.exShowroomRange}
                            onChange={(e) => handleVehiclePriceChange(v.id, 'exShowroomRange', e.target.value)}
                            className="adm-input px-2.5 py-1.5 text-xs w-40"
                          />
                        </td>

                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={v.onRoadKochiRange}
                            onChange={(e) => handleVehiclePriceChange(v.id, 'onRoadKochiRange', e.target.value)}
                            className="adm-input px-2.5 py-1.5 text-xs w-44"
                          />
                        </td>

                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setExpandedVehicleId(isExpanded ? null : v.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--adm-border)] px-2.5 py-1 text-xs font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
                          >
                            <span>{v.variants.length} trims</span>
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-[var(--adm-surface-muted)]">
                          <td colSpan={5} className="p-4 sm:p-5 border-b border-[var(--adm-border)]">
                            <div className="space-y-2">
                              <div className="text-xs font-medium text-[var(--adm-fg-muted)] mb-2">
                                Edit individual trim prices for {v.name}
                              </div>
                              {v.variants.map((variant, vIdx) => (
                                <div
                                  key={variant.id || vIdx}
                                  className="adm-surface rounded-lg grid grid-cols-12 gap-3 p-2.5 items-center text-xs"
                                >
                                  <div className="col-span-5 font-medium text-[var(--adm-fg)]">
                                    {variant.name}
                                  </div>
                                  <div className="col-span-3 text-[var(--adm-fg-subtle)]">
                                    {variant.fuel} · {variant.transmission}
                                  </div>
                                  <div className="col-span-4">
                                    <input
                                      type="text"
                                      value={variant.price}
                                      onChange={(e) => handleVariantPriceChange(v.id, vIdx, e.target.value)}
                                      className="adm-input w-full px-2.5 py-1.5 text-xs font-medium"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: KERALA TAX SLABS & FEES */}
      {activeTab === 'rto' && (
        <div className="space-y-6">
          <div className="adm-surface rounded-xl p-6">
            <h2 className="text-base font-semibold text-[var(--adm-fg)] mb-4">
              Kerala Road Tax Slabs
            </h2>
            <div className="space-y-2.5">
              {rtoConfig.taxSlabs.map((slab, sIdx) => (
                <div
                  key={slab.id}
                  className="adm-surface-muted rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 text-sm"
                >
                  <div>
                    <div className="font-medium text-[var(--adm-fg)]">{slab.label}</div>
                    <div className="text-xs text-[var(--adm-fg-subtle)]">
                      ₹{slab.minPriceLakhs}L – {slab.maxPriceLakhs === 999 ? 'Above' : `₹${slab.maxPriceLakhs}L`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--adm-fg-muted)]">Tax Rate:</span>
                    <input
                      type="number"
                      value={slab.taxPercent}
                      onChange={(e) => {
                        const next = [...rtoConfig.taxSlabs];
                        next[sIdx] = { ...next[sIdx], taxPercent: parseFloat(e.target.value) || 0 };
                        setRtoConfig({ ...rtoConfig, taxSlabs: next });
                      }}
                      className="adm-input w-20 px-2.5 py-1.5 text-sm text-right font-medium"
                    />
                    <span className="text-sm text-[var(--adm-fg-muted)]">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="adm-surface rounded-xl p-6 space-y-3">
              <h2 className="text-base font-semibold text-[var(--adm-fg)] mb-2">
                Statutory Charges
              </h2>

              <div className="flex items-center justify-between text-sm py-2 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">EV Road Tax</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={rtoConfig.evTaxPercent}
                    onChange={(e) => setRtoConfig({ ...rtoConfig, evTaxPercent: parseFloat(e.target.value) || 0 })}
                    className="adm-input w-20 px-2.5 py-1 text-sm text-right"
                  />
                  <span className="text-xs text-[var(--adm-fg-subtle)]">%</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm py-2 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">Insurance (1+3 Yr)</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="0.1"
                    value={rtoConfig.defaultInsurancePercent}
                    onChange={(e) =>
                      setRtoConfig({ ...rtoConfig, defaultInsurancePercent: parseFloat(e.target.value) || 0 })
                    }
                    className="adm-input w-20 px-2.5 py-1 text-sm text-right"
                  />
                  <span className="text-xs text-[var(--adm-fg-subtle)]">%</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm py-2 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">TCS (&gt; ₹10L)</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={rtoConfig.tcsPercent}
                    onChange={(e) => setRtoConfig({ ...rtoConfig, tcsPercent: parseFloat(e.target.value) || 0 })}
                    className="adm-input w-20 px-2.5 py-1 text-sm text-right"
                  />
                  <span className="text-xs text-[var(--adm-fg-subtle)]">%</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm py-2 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">Fastag Fee (₹)</span>
                <input
                  type="number"
                  value={rtoConfig.fastagFee}
                  onChange={(e) => setRtoConfig({ ...rtoConfig, fastagFee: parseInt(e.target.value) || 0 })}
                  className="adm-input w-24 px-2.5 py-1 text-sm text-right"
                />
              </div>

              <div className="flex items-center justify-between text-sm py-2">
                <span className="text-[var(--adm-fg-muted)]">Registration & Cess (₹)</span>
                <input
                  type="number"
                  value={rtoConfig.registrationFee}
                  onChange={(e) => setRtoConfig({ ...rtoConfig, registrationFee: parseInt(e.target.value) || 0 })}
                  className="adm-input w-24 px-2.5 py-1 text-sm text-right"
                />
              </div>
            </div>

            <div className="adm-surface rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[var(--adm-fg)]">
                Finance Benchmark
              </h2>

              <div className="flex items-center justify-between text-sm py-2 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">Interest Rate (% p.a.)</span>
                <input
                  type="number"
                  step="0.05"
                  value={rtoConfig.emiInterestRate}
                  onChange={(e) =>
                    setRtoConfig({ ...rtoConfig, emiInterestRate: parseFloat(e.target.value) || 0 })
                  }
                  className="adm-input w-20 px-2.5 py-1 text-sm text-right"
                />
              </div>

              <div className="flex items-center justify-between text-sm py-2">
                <span className="text-[var(--adm-fg-muted)]">Default Loan Tenure (Months)</span>
                <input
                  type="number"
                  value={rtoConfig.emiTenureMonths}
                  onChange={(e) =>
                    setRtoConfig({ ...rtoConfig, emiTenureMonths: parseInt(e.target.value) || 0 })
                  }
                  className="adm-input w-20 px-2.5 py-1 text-sm text-right"
                />
              </div>

              <p className="text-xs text-[var(--adm-fg-subtle)] pt-2">
                Used to compute approximate starting EMIs and Kerala on-road pricing estimates across the site.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ON-ROAD CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 adm-surface rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--adm-fg)]">Inputs</h2>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Model
              </label>
              <select
                value={calcVehicleId}
                onChange={(e) => {
                  setCalcVehicleId(e.target.value);
                  const found = vehicles.find((v) => v.id === e.target.value);
                  if (found) {
                    const priceNum = parseFloat(found.basePrice.replace(/[^0-9.]/g, '')) || 18.92;
                    setCalcExShowroomLakhs(priceNum);
                  }
                }}
                className="adm-input w-full px-3.5 py-2 text-sm"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.basePrice})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Ex-Showroom Price (Lakhs ₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={calcExShowroomLakhs}
                onChange={(e) => setCalcExShowroomLakhs(parseFloat(e.target.value) || 0)}
                className="adm-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                District RTO
              </label>
              <select
                value={calcDistrict}
                onChange={(e) => setCalcDistrict(e.target.value)}
                className="adm-input w-full px-3.5 py-2 text-sm"
              >
                {rtoConfig.districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Loan Tenure
                </label>
                <select
                  value={calcTenureYears}
                  onChange={(e) => setCalcTenureYears(parseInt(e.target.value) || 7)}
                  className="adm-input w-full px-3 py-2 text-sm"
                >
                  <option value={3}>3 Years</option>
                  <option value={5}>5 Years</option>
                  <option value={7}>7 Years</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Interest (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={calcInterestRate}
                  onChange={(e) => setCalcInterestRate(parseFloat(e.target.value) || 8.75)}
                  className="adm-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-2">
              <AdminButton
                variant="secondary"
                className="w-full"
                onClick={() => applyCalculatedRange(calcVehicleId)}
              >
                Use as Kochi On-Road Estimate
              </AdminButton>
            </div>
          </div>

          <div className="lg:col-span-7 adm-surface rounded-xl p-6 space-y-5">
            <div className="flex items-start justify-between pb-4 border-b border-[var(--adm-border)]">
              <div>
                <span className="text-xs font-medium text-[var(--adm-fg-subtle)]">
                  Estimated Kerala On-Road
                </span>
                <h3 className="text-xl font-semibold text-[var(--adm-fg)]">
                  {selectedVehicle.name}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-[var(--adm-fg-subtle)] block">Total</span>
                <span className="text-2xl font-semibold text-emerald-600">
                  ₹{breakdown.totalOnRoadLakhs} Lakhs*
                </span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1.5 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">Ex-Showroom Price</span>
                <span className="font-medium text-[var(--adm-fg)]">
                  ₹{(calcExShowroomLakhs * 100000).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">
                  Kerala Road Tax ({breakdown.taxPercent}%)
                </span>
                <span className="font-medium text-[var(--adm-fg)]">
                  ₹{breakdown.roadTax.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">Insurance (1+3 Yrs)</span>
                <span className="font-medium text-[var(--adm-fg)]">
                  ₹{breakdown.insurance.toLocaleString('en-IN')}
                </span>
              </div>
              {breakdown.tcs > 0 && (
                <div className="flex justify-between py-1.5 border-b border-[var(--adm-border)]">
                  <span className="text-[var(--adm-fg-muted)]">TCS (1%)</span>
                  <span className="font-medium text-[var(--adm-fg)]">
                    ₹{breakdown.tcs.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-[var(--adm-border)]">
                <span className="text-[var(--adm-fg-muted)]">Registration, Fastag & Cess</span>
                <span className="font-medium text-[var(--adm-fg)]">
                  ₹{breakdown.fees.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="adm-surface-muted rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-medium text-[var(--adm-fg-subtle)] block">
                  Estimated Monthly EMI (80% Loan)
                </span>
                <span className="text-xl font-semibold text-[var(--adm-fg)]">
                  ₹{breakdown.monthlyEMI.toLocaleString('en-IN')} / month
                </span>
              </div>
              <span className="text-xs text-[var(--adm-fg-subtle)]">
                {calcTenureYears} yrs @ {calcInterestRate}% p.a.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
