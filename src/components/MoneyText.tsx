import React from 'react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../utils/financeEngine';
import { CurrencyCode } from '../types/finance';

interface MoneyTextProps {
  amountTWD: number;
  currency?: CurrencyCode;
  compact?: boolean;
  className?: string;
  showSign?: boolean;
}

export const MoneyText: React.FC<MoneyTextProps> = ({
  amountTWD,
  currency,
  compact = false,
  className = '',
  showSign = false,
}) => {
  const { state } = useApp();
  const cur = currency ?? state.household.primaryCurrency;
  const formatted = formatMoney(amountTWD, cur, compact);
  const display = showSign && amountTWD > 0 ? `+${formatted}` : formatted;

  return (
    <span
      className={`tabular-nums ${state.privacyBlur ? 'privacy-blur' : 'privacy-clear'} ${className}`}
    >
      {state.privacyBlur ? '••••••' : display}
    </span>
  );
};
