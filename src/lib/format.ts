// Re-export formatters from mortgage.ts so consumers can import from a single
// formatting module without depending on the calculation surface.
export {
  formatCurrency,
  formatPercent,
  formatNumber,
} from './mortgage';
