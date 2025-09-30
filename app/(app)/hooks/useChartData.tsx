import { useMemo } from 'react';
import type { ChartDataPoint, TimeRange, RevenueData } from '../types';

interface UseChartDataProps {
  data: RevenueData[];
  timeRange: TimeRange;
  currentDate: Date;
}

export const useChartData = ({ data, timeRange, currentDate }: UseChartDataProps) => {
  return useMemo(() => {
    if (!data || data.length === 0) {
      // Données de démonstration réalistes pour la mode - CHIFFRE D'AFFAIRES CUMULÉ
      const defaultData: ChartDataPoint[] = [];
      const today = new Date();
      let cumulativeAmount = 0; // Montant cumulé
      let previousCumulativeAmount = 0; // Montant cumulé pour la période précédente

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

      // Déterminer le nombre de jours selon la période sélectionnée
      const getDaysForRange = (range: string, startDate: Date) => {
        switch (range) {
          case '1w': return 7;
          case '1m': return new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0).getDate();
          case '1y': return 12;
          default: return 30;
        }
      };

      const startDate = getStartDate(timeRange, currentDate);
      const days = getDaysForRange(timeRange, startDate);

      // Créer des données selon la période sélectionnée
      if (timeRange === '1w') {
        // 1S : Données par jour (7 jours, du lundi au dimanche)
        for (let i = 0; i < 7; i++) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + i);
          date.setHours(0, 0, 0, 0);
          
          let dailyAmount = 800 + Math.random() * 400;
          
          // Variations selon le jour de la semaine
          const dayOfWeek = date.getDay();
          if (dayOfWeek === 0 || dayOfWeek === 6) {
            dailyAmount *= 0.6; // Weekends
          }
          
          cumulativeAmount += Math.round(dailyAmount);
          
          const label = date.toLocaleDateString('fr-FR', { weekday: 'short' });
          
          // Générer des données de référence (semaine précédente) - CUMULÉ
          const previousDate = new Date(date);
          previousDate.setDate(previousDate.getDate() - 7);
          let previousDailyAmount = 600 + Math.random() * 300;
          
          // Variations selon le jour de la semaine
          const previousDayOfWeek = previousDate.getDay();
          if (previousDayOfWeek === 0 || previousDayOfWeek === 6) {
            previousDailyAmount *= 0.6; // Weekends
          }
          
          previousCumulativeAmount += Math.round(previousDailyAmount);

          defaultData.push({
            date: date.toISOString(),
            amount: cumulativeAmount,
            amountPrevious: previousCumulativeAmount,
            dailyAmount: Math.round(dailyAmount),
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
          
          let dailyAmount = 800 + Math.random() * 400;
          
          // Variations selon le jour de la semaine
          const dayOfWeek = date.getDay();
          if (dayOfWeek === 0 || dayOfWeek === 6) {
            dailyAmount *= 0.6; // Weekends
          }
          
          cumulativeAmount += Math.round(dailyAmount);
          
          const label = date.toLocaleDateString('fr-FR', { day: 'numeric' });
          
          // Générer des données de référence (mois précédent) - CUMULÉ
          const previousDate = new Date(date);
          previousDate.setMonth(previousDate.getMonth() - 1);
          let previousDailyAmount = 600 + Math.random() * 300;
          
          // Variations selon le jour de la semaine
          const previousDayOfWeek = previousDate.getDay();
          if (previousDayOfWeek === 0 || previousDayOfWeek === 6) {
            previousDailyAmount *= 0.6; // Weekends
          }
          
          previousCumulativeAmount += Math.round(previousDailyAmount);

          defaultData.push({
            date: date.toISOString(),
            amount: cumulativeAmount,
            amountPrevious: previousCumulativeAmount,
            dailyAmount: Math.round(dailyAmount),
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
          
          let monthlyAmount = 0;
          let previousMonthlyAmount = 0;
          
          if (!isFutureMonth) {
            // Générer des données réelles pour les mois écoulés
            monthlyAmount = 5000 + Math.random() * 10000;
          
            // Variations saisonnières
            if (month >= 2 && month <= 4) {
              monthlyAmount *= 1.2; // Printemps
            } else if (month >= 5 && month <= 7) {
              monthlyAmount *= 1.1; // Été
            } else if (month >= 8 && month <= 10) {
              monthlyAmount *= 1.3; // Automne (saison forte)
            } else {
              monthlyAmount *= 0.9; // Hiver
            }
            
            // Générer des données de référence (année précédente) - CUMULÉ
            const previousDate = new Date(date);
            previousDate.setFullYear(previousDate.getFullYear() - 1);
            previousMonthlyAmount = 4000 + Math.random() * 8000;
            
            // Variations saisonnières
            if (month >= 2 && month <= 4) {
              previousMonthlyAmount *= 1.2; // Printemps
            } else if (month >= 5 && month <= 7) {
              previousMonthlyAmount *= 1.1; // Été
            } else if (month >= 8 && month <= 10) {
              previousMonthlyAmount *= 1.3; // Automne (saison forte)
            } else {
              previousMonthlyAmount *= 0.9; // Hiver
            }
          }
          
          // Pour les mois futurs, garder le montant cumulé précédent
          if (!isFutureMonth) {
            cumulativeAmount += Math.round(monthlyAmount);
            previousCumulativeAmount += Math.round(previousMonthlyAmount);
          }

          defaultData.push({
            date: date.toISOString(),
            amount: cumulativeAmount,
            amountPrevious: previousCumulativeAmount,
            dailyAmount: Math.round(monthlyAmount),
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
