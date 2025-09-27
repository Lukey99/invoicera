'use client';
import React, { useMemo, useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
} from 'recharts';

interface RevenueData {
  date: string;
  amount: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  className?: string;
}

export default function RevenueChart({ data, className = '' }: RevenueChartProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [animationProgress, setAnimationProgress] = useState(0);

  useEffect(() => {
    setIsLoaded(true);
    const timer = setTimeout(() => setAnimationProgress(1), 100);
    return () => clearTimeout(timer);
  }, []);

  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      // Données de démonstration réalistes pour la mode - CHIFFRE D'AFFAIRES CUMULÉ
      const defaultData = [];
      const today = new Date();
      let cumulativeAmount = 0; // Montant cumulé

      // Créer des données avec des patterns réalistes
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        // Pattern de revenus quotidien réaliste pour une entreprise de mode
        let dailyAmount = 800; // Montant quotidien de base

        // Tendance croissante générale
        dailyAmount += (30 - i) * 15;

        // Variations hebdomadaires (weekends plus faibles)
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          dailyAmount *= 0.4; // Weekends 60% moins
        }

        // Variations aléatoires réalistes
        const randomFactor = 0.7 + Math.random() * 0.6; // Entre 0.7 et 1.3
        dailyAmount *= randomFactor;

        // Pics occasionnels (nouvelles collections, ventes)
        if (Math.random() < 0.2) {
          // 20% de chance d'un pic
          dailyAmount *= 1.8 + Math.random() * 1.2; // Pic de 80% à 200%
        }

        // Creux occasionnels
        if (Math.random() < 0.15) {
          // 15% de chance d'un creux
          dailyAmount *= 0.2 + Math.random() * 0.5; // Creux de 20% à 70%
        }

        // Ajouter au montant cumulé
        cumulativeAmount += Math.round(dailyAmount);

        defaultData.push({
          date: date.toISOString().split('T')[0],
          amount: cumulativeAmount, // Montant cumulé
          dailyAmount: Math.round(dailyAmount), // Montant quotidien pour référence
          day: date.getDate(),
          month: date.toLocaleDateString('fr-FR', { month: 'short' }),
        });
      }
      return defaultData;
    }
    return data.map(d => ({
      ...d,
      day: new Date(d.date).getDate(),
      month: new Date(d.date).toLocaleDateString('fr-FR', { month: 'short' }),
    }));
  }, [data]);

  const latestRevenue = chartData.length > 0 ? chartData[chartData.length - 1].amount : 0;
  const previousRevenue = chartData.length > 1 ? chartData[chartData.length - 2].amount : 0;
  const change =
    previousRevenue !== 0 ? ((latestRevenue - previousRevenue) / previousRevenue) * 100 : 0;

  // Couleurs dynamiques basées sur la performance
  const getGradientColors = () => {
    if (change >= 0) {
      return {
        from: '#10B981',
        to: '#34D399',
        stroke: '#059669',
      };
    } else {
      return {
        from: '#EF4444',
        to: '#F87171',
        stroke: '#DC2626',
      };
    }
  };

  const colors = getGradientColors();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const isPositive = value >= (chartData[chartData.length - 1]?.amount || 0);

      return (
        <div className="bg-gradient-to-br from-slate-800/95 to-slate-900/95 backdrop-blur-xl border border-slate-600/50 rounded-2xl p-6 shadow-2xl transform transition-all duration-300 scale-105">
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`w-3 h-3 rounded-full ${isPositive ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}
            ></div>
            <p className="text-white/80 text-sm font-medium">
              {new Date(label).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
          <p className="text-white text-2xl font-bold mb-1">
            {value.toLocaleString('fr-FR', {
              style: 'currency',
              currency: 'EUR',
            })}
          </p>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2 py-1 rounded-full ${isPositive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
            >
              {isPositive ? '↗' : '↘'}{' '}
              {Math.abs(
                ((value - (chartData[chartData.length - 1]?.amount || 0)) /
                  (chartData[chartData.length - 1]?.amount || 1)) *
                  100
              ).toFixed(1)}
              %
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`relative group ${className}`}>
      {/* Fond avec gradient animé et effets avancés */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl border border-slate-700/50 overflow-hidden">
        {/* Effet de vague animée subtile */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-500/5 to-transparent animate-pulse"></div>

        {/* Lignes de connexion animées */}
        <div className="absolute top-1/4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent animate-pulse"></div>
        <div
          className="absolute top-3/4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/20 to-transparent animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>

        {/* Effet de glow au hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl"></div>
      </div>

      {/* Contenu du graphique - Layout restructurée */}
      <div className="relative z-10 p-6 space-y-6">
        {/* Header avec titre et métriques */}
        <div className="flex items-center justify-between">
          <div
            className="transform transition-all duration-500"
            style={{ opacity: animationProgress }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
              <h3 className="text-2xl font-bold text-white">Chiffre d'affaires cumulé</h3>
            </div>
            <p className="text-white/70 text-sm flex items-center gap-2">
              <span className="w-1 h-1 bg-white/50 rounded-full"></span>
              Progression mensuelle par jour
            </p>
          </div>
          <div
            className="text-right transform transition-all duration-700 delay-200"
            style={{ opacity: animationProgress }}
          >
            <div className="relative">
              <p className="text-3xl font-extrabold text-white mb-1 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {latestRevenue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </p>
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                  change >= 0
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}
              >
                <span className="text-lg">{change >= 0 ? '↗' : '↘'}</span>
                <span>{Math.abs(change).toFixed(1)}%</span>
                <span className="text-xs opacity-70">vs mois dernier</span>
              </div>
            </div>
          </div>
        </div>

        {/* Graphique principal */}
        <div
          className="h-80 w-full transform transition-all duration-1000"
          style={{ opacity: animationProgress }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 20, right: 40, left: 20, bottom: 20 }}
              onMouseMove={e =>
                setHoveredPoint(
                  typeof e?.activeTooltipIndex === 'number' ? e.activeTooltipIndex : null
                )
              }
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <defs>
                {/* Gradient pour la zone de remplissage */}
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.from} stopOpacity={0.4} />
                  <stop offset="30%" stopColor={colors.from} stopOpacity={0.2} />
                  <stop offset="70%" stopColor={colors.from} stopOpacity={0.08} />
                  <stop offset="100%" stopColor={colors.from} stopOpacity={0.02} />
                </linearGradient>

                {/* Gradient pour la ligne - couleur unique */}
                <linearGradient id="strokeRevenue" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={colors.stroke} />
                  <stop offset="100%" stopColor={colors.stroke} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="2 4"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={0.8}
                opacity={0.6}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: 'rgba(255,255,255,0.6)',
                  fontSize: 11,
                  fontWeight: 500,
                }}
                interval="preserveStartEnd"
                tickMargin={8}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: 'rgba(255,255,255,0.6)',
                  fontSize: 11,
                  fontWeight: 500,
                }}
                tickFormatter={value => `€${(value / 1000).toFixed(0)}k`}
                tickMargin={8}
              />

              <Tooltip content={<CustomTooltip />} />

              <Area
                type="monotone"
                dataKey="amount"
                stroke={colors.stroke}
                strokeWidth={1.5}
                fill="url(#colorRevenue)"
                fillOpacity={1}
                dot={false}
                strokeLinecap="round"
                strokeLinejoin="round"
                activeDot={{
                  r: 4,
                  fill: colors.stroke,
                  stroke: '#fff',
                  strokeWidth: 2,
                  style: {
                    filter: 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.6))',
                  },
                }}
                animationBegin={0}
                animationDuration={2000}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Légende des axes */}
        <div
          className="flex justify-between text-xs text-white/60 transform transition-all duration-1000 delay-500"
          style={{ opacity: animationProgress }}
        >
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse"></div>
            <span>Début du mois</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Aujourd'hui</span>
            <div className="w-1 h-1 bg-purple-400 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Indicateurs de performance */}
        <div
          className="grid grid-cols-3 gap-4 transform transition-all duration-1000 delay-700"
          style={{ opacity: animationProgress }}
        >
          <div className="text-center p-3 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-white">
              {chartData.length > 0
                ? chartData[chartData.length - 1].amount.toLocaleString('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                  })
                : '€0'}
            </div>
            <div className="text-xs text-white/60">Total cumulé</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-white">
              {chartData.length > 0
                ? Math.round(
                    chartData[chartData.length - 1].amount / chartData.length
                  ).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
                : '€0'}
            </div>
            <div className="text-xs text-white/60">Moyenne/jour</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-lg font-bold text-white">
              {chartData.length > 1
                ? (
                    chartData[chartData.length - 1].amount - chartData[chartData.length - 2].amount
                  ).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
                : '€0'}
            </div>
            <div className="text-xs text-white/60">Aujourd'hui</div>
          </div>
        </div>
      </div>
    </div>
  );
}
