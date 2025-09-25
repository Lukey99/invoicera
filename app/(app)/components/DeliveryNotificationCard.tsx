'use client';
import React from 'react';
import { DeliveryNotification } from '../hooks/useDeliveryNotifications';
import Select from './Select';

export interface DeliveryNotificationCardProps {
  notification: DeliveryNotification;
  onUpdateStatus: (id: string, status: 'pending' | 'in_transit' | 'delivered') => void;
  onViewDetails: (id: string) => void;
}

export default function DeliveryNotificationCard({
  notification,
  onUpdateStatus,
  onViewDetails,
}: DeliveryNotificationCardProps) {
  const [status, setStatus] = React.useState(notification.status);
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      case 'normal':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
      case 'low':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/30';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Élevée';
      case 'normal':
        return 'Normale';
      case 'low':
        return 'Faible';
      default:
        return priority;
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return "À l'instant";
    } else if (diffInHours < 24) {
      return `Il y a ${diffInHours}h`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `Il y a ${diffInDays}j`;
    }
  };

  return (
    <div 
      className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-3 hover:shadow-md hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-200 hover:scale-[1.02] cursor-pointer"
      onClick={() => onViewDetails(notification.id)}
    >
      <div className="flex items-center justify-between">
        {/* Informations principales */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="flex-shrink-0">
            <div
              className={`w-2 h-2 rounded-full ${
                notification.priority === 'high'
                  ? 'bg-red-500'
                  : notification.priority === 'normal'
                    ? 'bg-blue-500'
                    : 'bg-green-500'
              }`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium text-slate-900 dark:text-white text-sm truncate">
                {notification.reference}
              </h4>
              <span
                className={`px-1.5 py-0.5 rounded text-xs font-medium ${getPriorityColor(notification.priority)}`}
              >
                {getPriorityLabel(notification.priority)}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {notification.clientName}
            </p>
          </div>
        </div>

        {/* Statut et actions */}
        <div className="flex items-center gap-2">
          {status !== 'delivered' && (
            <div onClick={(e) => e.stopPropagation()}>
              <Select
                value={status}
                onChange={e => {
                  const newStatus = e.target.value as any;
                  setStatus(newStatus);
                  onUpdateStatus(notification.id, newStatus);
                }}
                selectClassName="text-xs px-3 py-1.5 w-32"
              >
                <option value="pending">En attente</option>
                <option value="in_transit">En transit</option>
                <option value="delivered">Livré</option>
              </Select>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
