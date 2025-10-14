import { useMemo } from 'react';
import type { ChartDataPoint, TimeRange, ChartRevenueData } from '../types';

interface UseChartDataProps {
  data: ChartRevenueData[];
  timeRange: TimeRange;
  currentDate: Date;
}

const getStartDate = (range: string, currentDate: Date) => {
  const date = new Date(currentDate);
  switch (range) {
    case '1w':
      // Commencer au début de la semaine (lundi)
      const dayOfWeek = date.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      date.setDate(date.getDate() - daysToMonday);
      date.setHours(0, 0, 0, 0);
      return date;
    case '1m':
      // Commencer au début du mois
      date.setDate(1);
      date.setHours(0, 0, 0, 0);
      return date;
    case '1y':
      // Commencer au début de l'année
      date.setMonth(0, 1);
      date.setHours(0, 0, 0, 0);
      return date;
    default:
      return date;
  }
};

// Fonction pour traiter les vraies données des factures avec la même logique que les données de démonstration
const processRealInvoiceData = (data: ChartRevenueData[], timeRange: TimeRange, currentDate: Date): ChartDataPoint[] => {
  
  const startDate = getStartDate(timeRange, currentDate);
  const today = new Date();
  
  // Grouper les factures par jour/semaine/mois selon la période
  const groupedData = new Map<string, { amount: number; count: number }>();
  

  data.forEach(invoice => {
    const invoiceDate = new Date(invoice.date);
    
    // Ne traiter que les factures qui sont dans la période actuelle
    let shouldInclude = false;
    let key: string;
    
    if (timeRange === '1w') {
      // Pour la semaine : vérifier si la facture est dans la semaine actuelle
      const weekStart = getStartDate('1w', currentDate);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      shouldInclude = invoiceDate >= weekStart && invoiceDate <= weekEnd;
      key = invoiceDate.toISOString().split('T')[0];
    } else if (timeRange === '1m') {
      // Pour le mois : vérifier si la facture est dans le mois actuel
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth();
      
      // Inclure les factures du mois actuel
      const isCurrentMonth = invoiceDate.getFullYear() === currentYear && invoiceDate.getMonth() === currentMonth;
      
      shouldInclude = isCurrentMonth;
      key = invoiceDate.toISOString().split('T')[0];
    } else {
      // Pour l'année : vérifier si la facture est dans l'année actuelle
      const currentYear = currentDate.getFullYear();
      shouldInclude = invoiceDate.getFullYear() === currentYear;
      key = `${invoiceDate.getFullYear()}-${String(invoiceDate.getMonth() + 1).padStart(2, '0')}`;
    }
    
    // Ne traiter que les factures dans la période actuelle
    if (shouldInclude) {
      const existing = groupedData.get(key) || { amount: 0, count: 0 };
      groupedData.set(key, {
        amount: existing.amount + invoice.amount,
        count: existing.count + 1
      });
    }
  });
  
  
  // Utiliser exactement la même logique que les données de démonstration
  const defaultData: ChartDataPoint[] = [];
  let cumulativeAmount = 0;
  let previousCumulativeAmount = 0;

  const getDaysForRange = (range: string, startDate: Date) => {
    switch (range) {
      case '1w':
        return 7;
      case '1m':
        return new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0).getDate();
      case '1y':
        return 12;
      default:
        return 30;
    }
  };

  const days = getDaysForRange(timeRange, startDate);

  // Créer des données selon la période sélectionnée (même logique que les données de démonstration)
  if (timeRange === '1w') {
    // 1S : Données par jour (7 jours, du lundi au dimanche)
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      date.setHours(0, 0, 0, 0);

      const key = date.toISOString().split('T')[0];
      const dayData = groupedData.get(key);
      const dailyAmount = dayData ? dayData.amount : 0;
      cumulativeAmount += dailyAmount;

      const label = date.toLocaleDateString('fr-FR', { weekday: 'short' });

      // Générer des données de référence (semaine précédente) - CUMULÉ
      const previousDate = new Date(date);
      previousDate.setDate(previousDate.getDate() - 7);
      const previousKey = previousDate.toISOString().split('T')[0];
      const previousDayData = groupedData.get(previousKey);
      const previousDailyAmount = previousDayData ? previousDayData.amount : 0;
      previousCumulativeAmount += previousDailyAmount;

      defaultData.push({
        date: date.toISOString(),
        amount: cumulativeAmount,
        amountPrevious: previousCumulativeAmount,
        dailyAmount: dailyAmount,
        day: (i + 1).toString(),
        dayLabel: label,
        month: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
      });
    }
  } else if (timeRange === '1m') {
    // 1M : Données par jour du mois sélectionné
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      date.setHours(0, 0, 0, 0);

      const key = date.toISOString().split('T')[0];
      const dayData = groupedData.get(key);
      const dailyAmount = dayData ? dayData.amount : 0;
      cumulativeAmount += dailyAmount;
      

      const label = date.toLocaleDateString('fr-FR', { day: 'numeric' });

      // Générer des données de référence (mois précédent) - CUMULÉ
      const previousDate = new Date(date);
      previousDate.setMonth(previousDate.getMonth() - 1);
      const previousKey = previousDate.toISOString().split('T')[0];
      const previousDayData = groupedData.get(previousKey);
      const previousDailyAmount = previousDayData ? previousDayData.amount : 0;
      previousCumulativeAmount += previousDailyAmount;

      defaultData.push({
        date: date.toISOString(),
        amount: cumulativeAmount,
        amountPrevious: previousCumulativeAmount,
        dailyAmount: dailyAmount,
        day: (i + 1).toString(),
        dayLabel: label,
        month: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
      });
    }
  } else {
    // 1A : Données par mois (TOUS les mois de l'année, mais 0 pour les mois futurs)
    const currentYear = startDate.getFullYear();
    const currentMonth = today.getMonth();
    const isCurrentYear = currentYear === today.getFullYear();

    for (let month = 0; month < 12; month++) {
      const date = new Date(startDate.getFullYear(), month, 1);

      const isFutureMonth = isCurrentYear && month > currentMonth;
      const key = `${date.getFullYear()}-${String(month + 1).padStart(2, '0')}`;
      const monthData = groupedData.get(key);
      const monthlyAmount = isFutureMonth ? 0 : (monthData ? monthData.amount : 0);

      if (!isFutureMonth) {
        cumulativeAmount += monthlyAmount;
      }

      // Générer des données de référence (année précédente) - CUMULÉ
      const previousKey = `${date.getFullYear() - 1}-${String(month + 1).padStart(2, '0')}`;
      const previousMonthData = groupedData.get(previousKey);
      const previousMonthlyAmount = previousMonthData ? previousMonthData.amount : 0;
      if (!isFutureMonth) {
        previousCumulativeAmount += previousMonthlyAmount;
      }

      defaultData.push({
        date: date.toISOString(),
        amount: cumulativeAmount,
        amountPrevious: previousCumulativeAmount,
        dailyAmount: monthlyAmount,
        day: (month + 1).toString(),
        dayLabel: date.toLocaleDateString('fr-FR', { month: 'short' }),
        month: date.toLocaleDateString('fr-FR', { month: 'short' }),
      });
    }
  }

  // Ajouter une ligne verticale pour marquer la position temporelle actuelle (même logique)
  let currentPosition = 0;

  if (timeRange === '1w') {
    const dayOfWeek = currentDate.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    currentPosition = daysToMonday + 1;
  } else if (timeRange === '1m') {
    currentPosition = currentDate.getDate();
  } else if (timeRange === '1y') {
    currentPosition = currentDate.getMonth() + 1;
  }

  // Obtenir la valeur du dernier point (aujourd'hui)
  const lastValue = defaultData[currentPosition - 1]?.amount || 0;

  defaultData.forEach((item, index) => {
    const isPastOrCurrent = index + 1 <= currentPosition;
    const isCurrent = index + 1 === currentPosition;
    const isCurrentOrFuture = index + 1 >= currentPosition;
    const isFuture = index + 1 > currentPosition;

    if (isCurrent) {
      item.isCurrentTime = true;
    }

    // Données pour la courbe passée (jusqu'à aujourd'hui inclus)
    item.pastAmount = isPastOrCurrent ? item.amount : null;

    // Données pour la courbe future (à partir d'aujourd'hui inclus)
    item.futureAmount = isCurrentOrFuture ? (isFuture ? lastValue : item.amount) : null;

    // Pour la période précédente : garde sa couleur jaune même dans le futur
    item.pastAmountPrevious = isPastOrCurrent ? item.amountPrevious : null;
    item.futureAmountPrevious = isCurrentOrFuture ? item.amountPrevious : null;
  });


  return defaultData;
};

export const useChartData = ({ data, timeRange, currentDate }: UseChartDataProps) => {
  return useMemo(() => {
    // Si on a des vraies données de factures, les traiter avec la même logique
    if (data && data.length > 0) {
      return processRealInvoiceData(data, timeRange, currentDate);
    }
    
    // Sinon, si aucune donnée, retourner une série réelle vide (zéros) pour éviter le fallback démo
    if (!data || data.length === 0) {
      // Série à zéros pour garder le rendu du graphe sans données fictives
      const defaultData: ChartDataPoint[] = [];
      const today = new Date();
      let cumulativeAmount = 0; // Montant cumulé
      let previousCumulativeAmount = 0; // Montant cumulé pour la période précédente

      // Déterminer le nombre de jours selon la période sélectionnée
      const getDaysForRange = (range: string, startDate: Date) => {
        switch (range) {
          case '1w':
            return 7;
          case '1m':
            return new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0).getDate();
          case '1y':
            return 12;
          default:
            return 30;
        }
      };

      const startDate = getStartDate(timeRange, currentDate);
      const days = getDaysForRange(timeRange, startDate);

      // Créer des points à 0 selon la période sélectionnée
      if (timeRange === '1w') {
        // 1S : Données par jour (7 jours, du lundi au dimanche)
        for (let i = 0; i < 7; i++) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + i);
          date.setHours(0, 0, 0, 0);

          const dailyAmount = 0;
          cumulativeAmount += dailyAmount;

          const label = date.toLocaleDateString('fr-FR', { weekday: 'short' });

          // Générer des données de référence (semaine précédente) - CUMULÉ
          const previousDate = new Date(date);
          previousDate.setDate(previousDate.getDate() - 7);
          const previousDailyAmount = 0;
          previousCumulativeAmount += previousDailyAmount;

          defaultData.push({
            date: date.toISOString(),
            amount: cumulativeAmount,
            amountPrevious: previousCumulativeAmount,
            dailyAmount: dailyAmount,
            day: (i + 1).toString(),
            dayLabel: label,
            month: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          });
        }
      } else if (timeRange === '1m') {
        // 1M : Données par jour du mois sélectionné
        for (let i = 0; i < days; i++) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + i);
          date.setHours(0, 0, 0, 0);

          const dailyAmount = 0;
          cumulativeAmount += dailyAmount;

          const label = date.toLocaleDateString('fr-FR', { day: 'numeric' });

          // Générer des données de référence (mois précédent) - CUMULÉ
          const previousDate = new Date(date);
          previousDate.setMonth(previousDate.getMonth() - 1);
          const previousDailyAmount = 0;
          previousCumulativeAmount += previousDailyAmount;

          defaultData.push({
            date: date.toISOString(),
            amount: cumulativeAmount,
            amountPrevious: previousCumulativeAmount,
            dailyAmount: dailyAmount,
            day: (i + 1).toString(),
            dayLabel: label,
            month: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          });
        }
      } else {
        // 1A : Données par mois (TOUS les mois de l'année, mais 0 pour les mois futurs)
        const currentYear = startDate.getFullYear();
        const currentMonth = today.getMonth();
        const isCurrentYear = currentYear === today.getFullYear();

        for (let month = 0; month < 12; month++) {
          const date = new Date(startDate.getFullYear(), month, 1);

          // ✅ CORRECTION: Montants à ZÉRO pour les mois futurs
          const isFutureMonth = isCurrentYear && month > currentMonth;

          const monthlyAmount = 0;
          const previousMonthlyAmount = 0;

          // Pour les mois futurs, garder le montant cumulé précédent
          if (!isFutureMonth) {
            cumulativeAmount += monthlyAmount;
            previousCumulativeAmount += previousMonthlyAmount;
          }

          defaultData.push({
            date: date.toISOString(),
            amount: cumulativeAmount,
            amountPrevious: previousCumulativeAmount,
            dailyAmount: monthlyAmount,
            day: (month + 1).toString(),
            dayLabel: date.toLocaleDateString('fr-FR', { month: 'short' }),
            month: date.toLocaleDateString('fr-FR', { month: 'short' }),
          });
        }
      }

      // Ajouter une ligne verticale pour marquer la position temporelle actuelle
      let currentPosition = 0;

      if (timeRange === '1w') {
        const dayOfWeek = currentDate.getDay();
        const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        currentPosition = daysToMonday + 1;
      } else if (timeRange === '1m') {
        currentPosition = currentDate.getDate();
      } else if (timeRange === '1y') {
        currentPosition = currentDate.getMonth() + 1;
      }

      // Obtenir la valeur du dernier point (aujourd'hui)
      const lastValue = defaultData[currentPosition - 1]?.amount || 0;

      defaultData.forEach((item, index) => {
        const isPastOrCurrent = index + 1 <= currentPosition;
        const isCurrent = index + 1 === currentPosition;
        const isCurrentOrFuture = index + 1 >= currentPosition;
        const isFuture = index + 1 > currentPosition;

        if (isCurrent) {
          item.isCurrentTime = true;
        }

        // Données pour la courbe passée (jusqu'à aujourd'hui inclus)
        item.pastAmount = isPastOrCurrent ? item.amount : null;

        // Données pour la courbe future (à partir d'aujourd'hui inclus)
        // Pour la période actuelle : reste constante au dernier point
        item.futureAmount = isCurrentOrFuture ? (isFuture ? lastValue : item.amount) : null;

        // Pour la période précédente : garde sa couleur jaune même dans le futur
        item.pastAmountPrevious = isPastOrCurrent ? item.amountPrevious : null;
        item.futureAmountPrevious = isCurrentOrFuture ? item.amountPrevious : null;
      });

      return defaultData;
    }
    return data.map((d, index) => ({
      ...d,
      day: (index + 1).toString(),
      dayLabel: new Date(d.date).getDate().toString(),
      month: new Date(d.date).toLocaleDateString('fr-FR', { month: 'short' }),
    })) as ChartDataPoint[];
  }, [data, timeRange, currentDate]);
};
