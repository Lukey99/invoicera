import clsx from 'clsx';

type Props = {
  status: string;
};

export function StatusPill({ status }: Props) {
  const color =
    status === 'paid' || status === 'delivered'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
      : status === 'open' || status === 'in_transit'
        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
        : status === 'pending'
          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
          : 'bg-gray-500/15 text-gray-700 dark:text-gray-300';
  return (
    <span
      className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', color)}
    >
      {status}
    </span>
  );
}
