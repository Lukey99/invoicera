'use client';
import React, { useMemo, useState, useEffect, useCallback, memo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import CustomTooltip from './chart/CustomTooltip';
import ChartLegend from './chart/ChartLegend';
import PerformanceMetrics from './chart/PerformanceMetrics';
import { useChartData } from '../hooks/useChartData';
import { useChartColors } from '../hooks/useChartColors';
import type { RevenueChartProps, TimeRange, ChartDataPoint } from '../types';

const RevenueChart = memo<RevenueChartProps>(({ data, className = '' }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [chartDimensions, setChartDimensions] = useState({ width: 0, height: 0 });
  const [animationProgress, setAnimationProgress] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>('1m');
  const [currentDate, setCurrentDate] = useState(() => {
    // ✅ MEILLEURE PRATIQUE: S'assurer que la date initiale ne dépasse pas aujourd'hui
    const today = new Date();
    return today;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Fermer le datepicker quand on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showDatePicker) {
        const target = event.target as Element;
        if (!target.closest('[data-datepicker]')) {
          setShowDatePicker(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDatePicker]);

  // ✅ MEILLEURE PRATIQUE: useCallback pour les handlers d'événements
  const handleTimeRangeChange = useCallback((range: TimeRange) => {
    setTimeRange(range);
  }, []);

  const handlePreviousPeriod = useCallback(() => {
    const newDate = new Date(currentDate);
    if (timeRange === '1w') {
      newDate.setDate(newDate.getDate() - 7);
    } else if (timeRange === '1m') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (timeRange === '1y') {
      newDate.setFullYear(newDate.getFullYear() - 1);
    }
    setCurrentDate(newDate);
  }, [currentDate, timeRange]);

  const handleNextPeriod = useCallback(() => {
    const today = new Date();
    const newDate = new Date(currentDate);

    if (timeRange === '1w') {
      newDate.setDate(newDate.getDate() + 7);
    } else if (timeRange === '1m') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (timeRange === '1y') {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }

    // ✅ MEILLEURE PRATIQUE: Empêcher la navigation vers le futur
    if (newDate <= today) {
      setCurrentDate(newDate);
    }
  }, [currentDate, timeRange]);

  const handleToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  // Fonction pour afficher la période actuelle
  const getPeriodDisplay = useCallback(() => {
    if (timeRange === '1w') {
      const startOfWeek = new Date(currentDate);
      const dayOfWeek = startOfWeek.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      startOfWeek.setDate(startOfWeek.getDate() - daysToMonday);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);

      return `Semaine du ${startOfWeek.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} au ${endOfWeek.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
    } else if (timeRange === '1m') {
      return `Mois de ${currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
    } else if (timeRange === '1y') {
      return `Année ${currentDate.getFullYear()}`;
    }
    return '';
  }, [timeRange, currentDate]);

  // ✅ MEILLEURE PRATIQUE: Vérifier si on peut naviguer vers le futur
  const canNavigateToFuture = useMemo(() => {
    const today = new Date();
    const nextDate = new Date(currentDate);

    if (timeRange === '1w') {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (timeRange === '1m') {
      nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (timeRange === '1y') {
      nextDate.setFullYear(nextDate.getFullYear() + 1);
    }

    // Pour la vue année, vérifier aussi que l'année suivante n'est pas dans le futur
    if (timeRange === '1y') {
      const nextYear = nextDate.getFullYear();
      const currentYear = today.getFullYear();
      return nextYear <= currentYear;
    }

    return nextDate <= today;
  }, [currentDate, timeRange]);

  useEffect(() => {
    setIsLoaded(true);
    const timer = setTimeout(() => setAnimationProgress(1), 100);
    return () => clearTimeout(timer);
  }, []);

  // Utilisation des hooks optimisés
  const chartData = useChartData({ data, timeRange, currentDate }) || [];

  // Données animées: partent de 0 et progressent vers la vraie valeur selon animationProgress
  const animatedChartData = useMemo(() => {
    const p = Math.max(0, Math.min(1, animationProgress));
    if (p === 1) return chartData;
    return (chartData || []).map(d => ({
      ...d,
      pastAmount: typeof d.pastAmount === 'number' ? d.pastAmount * p : d.pastAmount,
      futureAmount: typeof d.futureAmount === 'number' ? d.futureAmount * p : d.futureAmount,
      pastAmountPrevious: typeof d.pastAmountPrevious === 'number' ? d.pastAmountPrevious * p : d.pastAmountPrevious,
      futureAmountPrevious: typeof d.futureAmountPrevious === 'number' ? d.futureAmountPrevious * p : d.futureAmountPrevious,
    }));
  }, [chartData, animationProgress]);

  const latestRevenue = chartData.length > 0 ? chartData[chartData.length - 1].amount : 0;
  const previousRevenue = chartData.length > 1 ? chartData[chartData.length - 2].amount : 0;
  const change =
    previousRevenue !== 0 ? ((latestRevenue - previousRevenue) / previousRevenue) * 100 : 0;

  // Utilisation du hook optimisé pour les couleurs
  const colors = useChartColors({ change });

  // Composant tooltip optimisé
  const renderTooltip = useCallback(
    (props: any) => {
      if (!props.active || !props.payload || props.payload.length === 0) {
        return null;
      }
      return <CustomTooltip {...props} timeRange={timeRange} chartData={chartData || []} />;
    },
    [timeRange, chartData]
  );

  return (
    <div
      key={`chart-${timeRange}-${currentDate.getTime()}`}
      className={`relative group ${className}`}
    >
      {/* Fond avec gradient subtil */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
        {/* Effet de glow au hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl"></div>
      </div>

      {/* Contenu du graphique - Layout restructurée */}
      <div className="relative z-10 p-6 space-y-4">
        {/* Header futuriste avec effets lumineux */}
        <div className="flex items-start justify-between">
          <div
            className="transform transition-all duration-500"
            style={{ opacity: Math.max(animationProgress, 0.8) }}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                Chiffre d'affaires cumulé
              </h3>
            </div>
          </div>

          <div
            className="text-right transform transition-all duration-700 delay-200 flex flex-col items-end"
            style={{ opacity: Math.max(animationProgress, 0.8) }}
          >
            <div className="relative">
              <p className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                {latestRevenue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </p>
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                  change >= 0
                    ? 'bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/30'
                    : 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30'
                }`}
              >
                <span className="text-lg">{change >= 0 ? '↗' : '↘'}</span>
                <span>{Math.abs(change).toFixed(1)}%</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">vs mois dernier</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Navigation temporelle */}
        <div className="bg-gradient-to-r from-slate-100/80 to-slate-200/80 dark:from-slate-800/80 dark:to-slate-700/80 backdrop-blur-sm rounded-xl p-4 border border-slate-300/30 dark:border-slate-600/30 shadow-lg">
          <div className="flex items-center justify-center w-full relative">
            {/* Navigation EXACTEMENT au centre */}
            <div className="flex items-center gap-4">
              <button
                onClick={handlePreviousPeriod}
                className="group flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200"
                title="Période précédente"
              >
                <svg
                  className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              {/* Datepicker magnifique */}
              <div className="relative" data-datepicker>
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200 min-w-[200px]"
                >
                  <svg
                    className="w-5 h-5 text-slate-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <div className="text-left">
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {timeRange === '1w' &&
                        (() => {
                          const startOfWeek = new Date(currentDate);
                          const dayOfWeek = startOfWeek.getDay();
                          const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                          startOfWeek.setDate(startOfWeek.getDate() - daysToMonday);
                          const endOfWeek = new Date(startOfWeek);
                          endOfWeek.setDate(endOfWeek.getDate() + 6);
                          return `Semaine du ${startOfWeek.getDate()}/${startOfWeek.getMonth() + 1} au ${endOfWeek.getDate()}/${endOfWeek.getMonth() + 1}`;
                        })()}
                      {timeRange === '1m' &&
                        currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                      {timeRange === '1y' && `Année ${currentDate.getFullYear()}`}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {timeRange === '1w' && 'Sélectionner une semaine'}
                      {timeRange === '1m' && 'Sélectionner un mois'}
                      {timeRange === '1y' && 'Sélectionner une année'}
                    </div>
                  </div>
                  <svg
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${showDatePicker ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Calendrier dropdown */}
                {showDatePicker && (
                  <div className="absolute top-full left-0 mt-2 w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl z-50 max-h-96 overflow-hidden">
                    {timeRange === '1w' && (
                      <div className="p-6">
                        <div className="text-center mb-4">
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                            Sélectionner une semaine
                          </h3>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            {currentDate.getFullYear()}
                          </div>
                        </div>
                        <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
                          <div className="grid grid-cols-2 gap-2 pr-2">
                            {Array.from({ length: 52 }, (_, i) => {
                              const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
                              const startOfWeek = new Date(startOfYear);
                              startOfWeek.setDate(
                                startOfYear.getDate() + i * 7 - startOfYear.getDay() + 1
                              );
                              const endOfWeek = new Date(startOfWeek);
                              endOfWeek.setDate(startOfWeek.getDate() + 6);

                              const isCurrentWeek =
                                startOfWeek <= currentDate && endOfWeek >= currentDate;
                              const isSelected =
                                startOfWeek.getTime() ===
                                (() => {
                                  const selectedStart = new Date(currentDate);
                                  const dayOfWeek = selectedStart.getDay();
                                  const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                                  selectedStart.setDate(selectedStart.getDate() - daysToMonday);
                                  return selectedStart.getTime();
                                })();

                              return (
                                <button
                                  key={i}
                                  onClick={() => {
                                    setCurrentDate(startOfWeek);
                                    setShowDatePicker(false);
                                  }}
                                  className={`p-3 rounded-lg text-xs font-medium transition-all duration-200 ${
                                    isSelected
                                      ? 'bg-blue-500 text-white'
                                      : isCurrentWeek
                                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                                  }`}
                                >
                                  <div>Semaine {i + 1}</div>
                                  <div className="text-xs opacity-75">
                                    {startOfWeek.getDate()}/{startOfWeek.getMonth() + 1} -{' '}
                                    {endOfWeek.getDate()}/{endOfWeek.getMonth() + 1}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {timeRange === '1m' && (
                      <div className="p-6">
                        <div className="text-center mb-4">
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                            Sélectionner un mois
                          </h3>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            {currentDate.getFullYear()}
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {Array.from({ length: 12 }, (_, i) => {
                            const monthDate = new Date(currentDate.getFullYear(), i, 1);
                            const isCurrentMonth =
                              monthDate.getMonth() === new Date().getMonth() &&
                              monthDate.getFullYear() === new Date().getFullYear();
                            const isSelected = monthDate.getMonth() === currentDate.getMonth();

                            return (
                              <button
                                key={i}
                                onClick={() => {
                                  setCurrentDate(monthDate);
                                  setShowDatePicker(false);
                                }}
                                className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                                  isSelected
                                    ? 'bg-blue-500 text-white'
                                    : isCurrentMonth
                                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                      : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                                }`}
                              >
                                {monthDate.toLocaleDateString('fr-FR', { month: 'short' })}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {timeRange === '1y' && (
                      <div className="p-6">
                        <div className="text-center mb-4">
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                            Sélectionner une année
                          </h3>
                        </div>
                        <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
                          <div className="grid grid-cols-4 gap-2 pr-2">
                            {Array.from({ length: 20 }, (_, i) => {
                              const year = new Date().getFullYear() - i;
                              const isCurrentYear = year === new Date().getFullYear();
                              const isSelected = year === currentDate.getFullYear();

                              return (
                                <button
                                  key={year}
                                  onClick={() => {
                                    setCurrentDate(new Date(year, 0, 1));
                                    setShowDatePicker(false);
                                  }}
                                  className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                                    isSelected
                                      ? 'bg-blue-500 text-white'
                                      : isCurrentYear
                                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                                  }`}
                                >
                                  {year}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={handleNextPeriod}
                disabled={!canNavigateToFuture}
                className={`group flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 ${
                  canNavigateToFuture
                    ? 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-200 dark:border-slate-800'
                }`}
                title={
                  canNavigateToFuture ? 'Période suivante' : "Impossible d'aller dans le futur"
                }
              >
                <svg
                  className={`h-4 w-4 transition-transform ${canNavigateToFuture ? 'group-hover:translate-x-0.5' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>

            {/* Sélecteur de vue à droite - position absolue */}
            <div className="absolute right-0 flex items-center bg-slate-200/50 dark:bg-slate-700/50 rounded-lg p-1">
              {(['1w', '1m', '1y'] as TimeRange[]).map(range => (
                <button
                  key={range}
                  onClick={() => handleTimeRangeChange(range)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
                    timeRange === range
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-600/50'
                  }`}
                >
                  {range === '1w' && '1S'}
                  {range === '1m' && '1M'}
                  {range === '1y' && '1A'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 3: Graphique principal */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          {/* Légende des courbes - Style minimaliste */}
          <ChartLegend timeRange={timeRange} colors={colors} />

          <div
            className="h-80 w-full transform transition-all duration-1000"
            style={{ opacity: Math.max(animationProgress, 0.8) }}
            role="img"
            aria-label={`Graphique du chiffre d'affaires cumulé montrant une progression de ${change >= 0 ? '+' : ''}${change.toFixed(1)}%`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={animatedChartData}
                margin={{ top: 20, right: 40, left: 20, bottom: 20 }}
                onMouseMove={e =>
                  setHoveredPoint(
                    typeof e?.activeTooltipIndex === 'number' ? e.activeTooltipIndex : null
                  )
                }
                onMouseLeave={() => setHoveredPoint(null)}
                aria-label="Graphique en aires du chiffre d'affaires cumulé"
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

                  {/* Gradient pour la courbe de référence */}
                  <linearGradient id="colorPrevious" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EAB308" stopOpacity={0.25} />
                    <stop offset="30%" stopColor="#EAB308" stopOpacity={0.15} />
                    <stop offset="70%" stopColor="#EAB308" stopOpacity={0.08} />
                    <stop offset="100%" stopColor="#EAB308" stopOpacity={0.02} />
                  </linearGradient>

                  {/* Gradient pour la courbe future */}
                  <linearGradient id="futureGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#94A3B8" stopOpacity={0.3} />
                    <stop offset="30%" stopColor="#94A3B8" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#94A3B8" stopOpacity={0.05} />
                  </linearGradient>

                  {/* Gradient pour la courbe future de l'année précédente */}
                  <linearGradient id="futurePreviousGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#CBD5E1" stopOpacity={0.2} />
                    <stop offset="30%" stopColor="#CBD5E1" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#CBD5E1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="2 4"
                  className="stroke-slate-300/60 dark:stroke-white/10"
                  strokeWidth={0.8}
                  opacity={0.5}
                />

                <XAxis
                  dataKey="dayLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: 'currentColor',
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                  className="text-slate-700 dark:text-white"
                  interval={timeRange === '1w' ? 0 : "preserveStartEnd"}
                  tickMargin={8}
                  tickFormatter={(value, index) => {
                    return value; // Utiliser directement la valeur
                  }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: 'currentColor',
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                  className="text-slate-700 dark:text-white"
                  tickFormatter={value => `€${(value / 1000).toFixed(0)}k`}
                  tickMargin={8}
                />

                <Tooltip content={renderTooltip} />

                {/* Courbe passée (jusqu'à aujourd'hui) */}
                <Area
                  type="monotone"
                  dataKey="pastAmount"
                  stroke={colors.stroke}
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                  fillOpacity={1}
                  dot={props => {
                    const { cx, cy, payload, index } = props;

                    // Afficher un point spécial pour la position temporelle actuelle
                    if (payload && payload.isCurrentTime) {
                      return (
                        <circle
                          key={`current-time-${index}`}
                          cx={cx}
                          cy={cy}
                          r={3}
                          fill="#EF4444"
                          stroke="#fff"
                          strokeWidth={1.5}
                          style={{
                            filter: 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.8))',
                          }}
                        />
                      );
                    }

                    return <circle key={`dot-${index}`} cx={cx} cy={cy} r={0} fill="transparent" />;
                  }}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animationBegin={0}
                  animationDuration={2000}
                  animationEasing="ease-out"
                />

                {/* Courbe future (à partir d'aujourd'hui) */}
                <Area
                  type="stepAfter"
                  dataKey="futureAmount"
                  stroke="#94A3B8"
                  strokeWidth={1}
                  fill="url(#futureGradient)"
                  fillOpacity={0.3}
                  dot={false}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animationBegin={500}
                  animationDuration={1500}
                  animationEasing="ease-out"
                />

                {/* Courbe passée de l'année précédente */}
                <Area
                  type="monotone"
                  dataKey="pastAmountPrevious"
                  stroke="#EAB308"
                  strokeWidth={1.3}
                  strokeOpacity={0.7}
                  strokeDasharray="4 4"
                  fill="url(#colorPrevious)"
                  fillOpacity={0.3}
                  dot={false}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animationBegin={500}
                  animationDuration={1500}
                  animationEasing="ease-out"
                />

                {/* Courbe future de l'année précédente - garde la couleur jaune */}
                <Area
                  type="monotone"
                  dataKey="futureAmountPrevious"
                  stroke="#EAB308"
                  strokeWidth={1.3}
                  strokeOpacity={0.7}
                  strokeDasharray="4 4"
                  fill="url(#colorPrevious)"
                  fillOpacity={0.3}
                  dot={false}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animationBegin={500}
                  animationDuration={1500}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SECTION 4: Indices de performance */}
        <PerformanceMetrics chartData={chartData} animationProgress={animationProgress} />
      </div>
    </div>
  );
});

RevenueChart.displayName = 'RevenueChart';

export default RevenueChart;
