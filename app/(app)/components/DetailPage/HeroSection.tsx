import React from 'react';

interface HeroSectionProps {
  icon: string;
  title: string;
  subtitle?: string;
  amount?: string;
  amountLabel?: string;
  badges?: React.ReactNode;
  className?: string;
}

export default function HeroSection({
  icon,
  title,
  subtitle,
  amount,
  amountLabel,
  badges,
  className = '',
}: HeroSectionProps) {
  return (
    <section className={`mb-12 ${className}`}>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 border border-slate-700/50">
        {/* Effet de particules animées */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(59,130,246,0.15),transparent_50%)] animate-pulse"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(139,92,246,0.1),transparent_50%)] animate-pulse delay-1000"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.08),transparent_50%)] animate-pulse delay-2000"></div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl shadow-xl">
                {icon}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-1">{title}</h1>
                <div className="flex items-center gap-3">
                  {badges}
                  {subtitle && <span className="text-white/70 text-base">{subtitle}</span>}
                </div>
              </div>
            </div>
            {amount && (
              <div className="text-right">
                <div className="text-4xl font-bold text-white mb-1">{amount}</div>
                {amountLabel && <div className="text-white/70 text-sm">{amountLabel}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
