// Variable lhsPriority doesn't exist. Should be balancePriority. Impact: Runtime error - code will crash.
// The logic is backwards - it keeps balances with amount ≤ 0 and discards positive amounts. Impact: Displays empty/negative balances instead of valid ones.
// getPriority(balance.blockchain) accesses a property not defined in the interface. Impact: TypeScript compilation error.
// prices is in the dependency array but never used in the memoized calculation.
// When priorities are equal, the function returns undefined instead of 0, which can lead to inconsistent sorting behavior.
// getPriority is called 2× for each balance (once in filter, once in sort)
// Creates an entire array that's immediately discarded.
// Two separate .map() operations instead of one.
// Index as key causes React reconciliation issues when list order changes.
// TypeScript's any bypasses type checking.



interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain;
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
  usdValue: number;
}

// Use enum for type safety instead of magic numbers
enum Blockchain {
  Osmosis = 'Osmosis',
  Ethereum = 'Ethereum',
  Arbitrum = 'Arbitrum',
  Zilliqa = 'Zilliqa',
  Neo = 'Neo'
}

// Configuration object instead of switch statement
const BLOCKCHAIN_PRIORITIES: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20
} as const;

const DEFAULT_PRIORITY = -99;

const WalletPage: React.FC<BoxProps> = (props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  // Pure function - easier to test and reason about
  const getPriority = (blockchain: string): number => {
    return BLOCKCHAIN_PRIORITIES[blockchain] ?? DEFAULT_PRIORITY;
  };

  // Single pass: filter, augment with priority, sort, and format
  const formattedBalances = useMemo(() => {
    return balances
      // Filter valid balances
      .filter((balance) => {
        const priority = getPriority(balance.blockchain);
        return priority > DEFAULT_PRIORITY && balance.amount > 0;
      })
      // Augment with priority (compute once, use multiple times)
      .map((balance) => ({
        ...balance,
        priority: getPriority(balance.blockchain)
      }))
      // Sort by priority (descending)
      .sort((lhs, rhs) => rhs.priority - lhs.priority)
      // Format in the same pass
      .map((balance): FormattedWalletBalance => ({
        ...balance,
        formatted: balance.amount.toFixed(2),
        usdValue: prices[balance.currency] * balance.amount
      }));
  }, [balances, prices]); // Now prices IS used, so dependency is correct

  return (
    <div {...rest}>
      {formattedBalances.map((balance) => (
        <WalletRow
          className={classes.row}
          key={balance.currency} // ✅ Use stable unique identifier
          amount={balance.amount}
          usdValue={balance.usdValue}
          formattedAmount={balance.formatted}
        />
      ))}
    </div>
  );
};