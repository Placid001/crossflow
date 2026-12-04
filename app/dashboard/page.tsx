'use client';
import Link from 'next/link';
import Brand from '../../components/Brand';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import XLayerWallet from '../components/XLayerWallet';

import MorphoMarkets from '../components/MorphoMarkets';
import { useWallet } from '../components/WalletProvider';
import {
  Activity, TrendingUp, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, ChevronDown,
  Compass, ExternalLink, Eye, EyeOff, Gauge, LayoutDashboard,
  LifeBuoy, Menu, MoreHorizontal, Search, Settings, ShieldCheck, Sparkles,
  Wallet, X, Zap, Layers3, History, CandlestickChart, BrainCircuit
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { demoMarkets, accountTotalsForNetwork, type DemoAction, type DemoAsset } from '../../lib/demo/engine';
import { useDemoAccount } from '../../lib/demo/use-demo-account';
import TapeoutPolicyCard from '../components/TapeoutPolicyCard';

type NavItem = { label: string; icon: React.ElementType; section: string };
const nav: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard, section: 'Workspace' },
  { label: 'Portfolio', icon: Wallet, section: 'Workspace' },
  { label: 'Markets', icon: CandlestickChart, section: 'Lending' },
  { label: 'Supply', icon: ArrowUpRight, section: 'Lending' },
  { label: 'Borrow', icon: ArrowDownLeft, section: 'Lending' },
  { label: 'Repay', icon: ArrowDownLeft, section: 'Manage' },
  { label: 'Withdraw', icon: ArrowUpRight, section: 'Manage' },
  { label: 'Cross-chain', icon: ArrowLeftRight, section: 'Lending' },
  { label: 'Positions', icon: Layers3, section: 'Manage' },
  { label: 'Transactions', icon: History, section: 'Manage' },
{ label: 'Interest', icon: TrendingUp, section: 'Manage' },
  { label: 'Risk Centre', icon: ShieldCheck, section: 'Intelligence' },
  { label: 'Proof Infrastructure', icon: Zap, section: 'Infrastructure' },
  { label: 'Opportunity Finder', icon: Compass, section: 'Intelligence' },
  { label: 'Simulator', icon: Gauge, section: 'Intelligence' },
  { label: 'AI Copilot', icon: BrainCircuit, section: 'Intelligence' },
  { label: 'Notifications', icon: Bell, section: 'Preferences' },
  { label: 'Settings', icon: Settings, section: 'Preferences' },
];

const markets = demoMarkets.map((market) => {
  const supplyApy = Number(market.apy.replace('%', ''));

  return {
    asset: market.asset,
    symbol: market.name,
    network: market.network,
    supply: market.apy,
    borrow: `${(supplyApy * 1.5).toFixed(2)}%`,
    liquidity: 'Demo liquidity',
    icon: market.asset === 'USDC' ? 'USDC' : market.asset === 'ETH' ? 'ETH' : 'WBTC',
    tone: market.color,
  };
});
const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const tokenUsd = (asset: DemoAsset, amount: number) => {
  const market = demoMarkets.find(m => m.asset === asset);
  return usd(amount * (market?.priceUsd ?? 0));
};
const interestTokenUsd = (asset: DemoAsset, amount: number) => {
  const market = demoMarkets.find((m) => m.asset === asset);
  const value = amount * (market?.priceUsd ?? 0);
  return `$${value.toFixed(6)}`;
};

function AssetLabel({ symbol }: { symbol: string }) {
  const tone = symbol === 'ETH' ? 'purple' : symbol === 'WBTC' ? 'orange' : 'blue';
  return (
    <span className="asset-identity">
      <Coin symbol={symbol} tone={tone} />
      <strong>{symbol}</strong>
    </span>
  );
}
function Coin({ symbol, tone }: { symbol: string; tone: string }) {
  const normalized = symbol.toUpperCase() === '$' ? 'USDC' : symbol.toUpperCase();
  const logos: Record<string, string> = {
    USDC: 'https://coin-logos.simplr.sh/images/usd-coin/standard.png',
    ETH: 'https://coin-logos.simplr.sh/images/ethereum/standard.png',
    WBTC: 'https://coin-logos.simplr.sh/images/wrapped-bitcoin/standard.png',
  };
  return (
    <span className={`coin ${tone} coin-with-logo`} title={normalized}>
      <span className="coin-fallback">{normalized === 'WBTC' ? '₿' : normalized === 'ETH' ? 'Ξ' : '$'}</span>
      {logos[normalized] && (
        <img
          src={logos[normalized]}
          alt={`${normalized} token logo`}
          onError={(event) => { event.currentTarget.style.display = 'none'; }}
        />
      )}
    </span>
  );
}
function Pill({ children, kind = 'neutral' }: { children: React.ReactNode; kind?: string }) { return <span className={`pill ${kind}`}>{children}</span>; }

type AaveMarket = {
  address: string;
  symbol: string;
  supplyAprPercent: number | string;
  variableBorrowAprPercent: number | string;
  availableLiquidity: string | number;
  totalSupplied: string | number;
  ltvPercent: number | string;
  frozen: boolean;
  active: boolean;
  supplyEligibleByConfiguration: boolean;
  borrowEligibleByConfiguration: boolean;
};

type AaveAccountData = {
  account: {
    totalCollateralUsd: string;
    totalDebtUsd: string;
    availableBorrowsUsd: string;
    currentLiquidationThreshold: string;
    ltv: string;
    healthFactor: string | null;
  };
  positions: Array<Record<string, unknown>>;
  asOf: string;
};
const aaveNetworkOptions = [
    { id: 'ethereum', name: 'Ethereum', chainId: 1 },
    { id: 'arbitrum', name: 'Arbitrum One', chainId: 42161 },
    { id: 'optimism', name: 'Optimism', chainId: 10 },
    { id: 'polygon', name: 'Polygon', chainId: 137 },
    { id: 'base', name: 'Base', chainId: 8453 },
    { id: 'bnb', name: 'BNB Chain', chainId: 56 },
    { id: 'avalanche', name: 'Avalanche', chainId: 43114 },
    { id: 'scroll', name: 'Scroll', chainId: 534352 },
    { id: 'xlayer', name: 'X Layer', chainId: 196 },
  ];


export default function Home() {
  const { address, network } = useWallet();
  const [selectedAaveNetwork, setSelectedAaveNetwork] = useState('arbitrum');
  useEffect(() => {
    const matchingNetwork = aaveNetworkOptions.find(
      item => item.chainId === network?.id
    );
    if (matchingNetwork) {
      setSelectedAaveNetwork(matchingNetwork.id);
      const networkNames: Record<string, string> = {
        ethereum: 'Ethereum',
        arbitrum: 'Arbitrum',
        optimism: 'Optimism',
        polygon: 'Polygon',
        base: 'Base',
        bnb: 'BNB Chain',
        avalanche: 'Avalanche',
        scroll: 'Scroll',
        xlayer: 'X Layer',
      };
      setActionNetwork(networkNames[matchingNetwork.id] ?? matchingNetwork.name);
    }
  }, [network?.id]);
  const aaveNetwork = selectedAaveNetwork;
  const demoNetworkNames: Record<string, string> = {
    ethereum: 'Ethereum',
    arbitrum: 'Arbitrum',
    optimism: 'Optimism',
    polygon: 'Polygon',
    base: 'Base',
    bnb: 'BNB Chain',
    avalanche: 'Avalanche',
    scroll: 'Scroll',
    xlayer: 'X Layer',
  };
  const selectedAaveNetworkName =
    aaveNetworkOptions.find(item => item.id === selectedAaveNetwork)?.name ?? 'Aave network';
 const selectedAaveChainId =
  aaveNetworkOptions.find(item => item.id === selectedAaveNetwork)?.chainId;
    const [active, setActiveState] = useState('Overview');

  const [riskNotificationRead, setRiskNotificationRead] = useState(false);

  useEffect(() => {
    const savedStatus = window.localStorage.getItem(
      'crossflow-risk-notification-read'
    );
    setRiskNotificationRead(savedStatus === 'true');
  }, []);

  const toggleRiskNotificationRead = () => {
    const nextStatus = !riskNotificationRead;
    setRiskNotificationRead(nextStatus);
    window.localStorage.setItem(
      'crossflow-risk-notification-read',
      String(nextStatus)
    );
  };

  const markAllNotificationsRead = () => {
    setRiskNotificationRead(true);
    window.localStorage.setItem(
      'crossflow-risk-notification-read',
      'true'
    );
  };
  const setActive = useCallback((section: string) => {
    setActiveState(section);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (section === 'Overview') params.delete('section');
      else params.set('section', section.toLowerCase().replace(/\s+/g, '-'));
      const query = params.toString();
      window.history.pushState(null, '', query ? window.location.pathname + '?' + query : window.location.pathname);
    }
  }, [setActiveState]);

  useEffect(() => {
    const restoreSection = () => {
      const slug = new URLSearchParams(window.location.search).get('section');
      const match = nav.find(item => item.label.toLowerCase().replace(/\s+/g, '-') === slug);
      setActiveState(match?.label ?? 'Overview');
    };
    restoreSection();
    window.addEventListener('popstate', restoreSection);
    return () => window.removeEventListener('popstate', restoreSection);
  }, []);
  const [aaveMarkets, setAaveMarkets] = useState<AaveMarket[]>([]);
  const [aaveLoading, setAaveLoading] = useState(false);
  const [aaveError, setAaveError] = useState('');
  const [aaveAccount, setAaveAccount] = useState<AaveAccountData | null>(null);
  const [aaveAccountLoading, setAaveAccountLoading] = useState(false);
  const [aaveAccountError, setAaveAccountError] = useState('');


  useEffect(() => {
    let cancelled = false;

    const loadAaveMarkets = async () => {
      setAaveMarkets([]);
      if (!aaveNetwork) {
        setAaveLoading(false);
        setAaveError('Select a supported Aave network to view live markets.');
        return;
      }

      setAaveLoading(true);
      setAaveError('');

      try {
        const response = await fetch(`/api/aave/${aaveNetwork}/markets`, {
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error('Unable to load Aave market data.');
        }

        const data = await response.json();

        if (!cancelled) {
          setAaveMarkets(data.markets ?? []);
        }
      } catch (error) {
        if (!cancelled) {
          setAaveError(
            error instanceof Error ? error.message : 'Aave market data is unavailable.'
          );
        }
      } finally {
        if (!cancelled) {
          setAaveLoading(false);
        }
      }
    };

    loadAaveMarkets();

    return () => {
      cancelled = true;
    };
  }, [aaveNetwork]);
  useEffect(() => {
    let cancelled = false;

    const loadAaveAccount = async () => {
      setAaveAccount(null);
      setAaveAccountError('');

  if (!address || !aaveNetwork || network?.id !== selectedAaveChainId) {
        setAaveAccountLoading(false);
        return;
      }

      setAaveAccountLoading(true);

      try {
        const response = await fetch(
          `/api/aave/${aaveNetwork}/account?address=${encodeURIComponent(address)}`,
          { cache: 'no-store' }
        );

        if (!response.ok) {
          throw new Error('Unable to load your live Aave account.');
        }

        const data = await response.json();

        if (!cancelled) {
          setAaveAccount(data);
        }
      } catch (error) {
        if (!cancelled) {
          setAaveAccountError(
            error instanceof Error ? error.message : 'Aave account data is unavailable.'
          );
        }
      } finally {
        if (!cancelled) {
          setAaveAccountLoading(false);
        }
      }
    };

    loadAaveAccount();

    return () => {
      cancelled = true;
    };
  }, [address, aaveNetwork, selectedAaveChainId, network?.id]);
 const [simSupply, setSimSupply] = useState('0');
const [simBorrow, setSimBorrow] = useState('0');
const [simPriceChange, setSimPriceChange] = useState('0');
const [simBorrowApy, setSimBorrowApy] = useState('5');
const [simDuration, setSimDuration] = useState('30');
const [copilotQuestion, setCopilotQuestion] = useState('');

const [copilotMessages, setCopilotMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
const [copilotMessagesReady, setCopilotMessagesReady] = useState(false);

useEffect(() => {
    try {
        const saved = window.localStorage.getItem('crossflow-ai-chat-v1');
        if (saved) {
            const parsed: unknown = JSON.parse(saved);
            if (
                Array.isArray(parsed) &&
                parsed.every(item =>
                    item &&
                    (item.role === 'user' || item.role === 'assistant') &&
                    typeof item.content === 'string'
                )
            ) {
                setCopilotMessages(parsed);
            }
        }
    } catch (error) {
        console.error('Unable to restore Crossflow AI conversation:', error);
    } finally {
        setCopilotMessagesReady(true);
    }
}, []);

useEffect(() => {
    if (!copilotMessagesReady) return;
    try {
        window.localStorage.setItem('crossflow-ai-chat-v1', JSON.stringify(copilotMessages));
    } catch (error) {
        console.error('Unable to save Crossflow AI conversation:', error);
    }
}, [copilotMessages, copilotMessagesReady]);
const [copilotLoading, setCopilotLoading] = useState(false);

const askCopilot = async () => {
  const question = copilotQuestion.trim();
  if (!question || copilotLoading) return;

  const conversation = [
    ...copilotMessages,
    { role: 'user' as const, content: question }
  ];

  const accountContext = {
    walletConnected: Boolean(address),
    walletNetwork: network?.name ?? null,
    selectedAaveNetwork: selectedAaveNetworkName,
    aaveAccountStatus: !address
      ? 'Wallet not connected'
      : network?.id !== selectedAaveChainId
        ? 'Wallet is on a different network'
        : aaveAccountLoading
          ? 'Account data is loading'
          : aaveAccountError
            ? 'Account data unavailable'
            : aaveAccount
              ? 'Account data available'
              : 'No account data available',
    aaveAccount: aaveAccount
      ? {
          totalCollateralUsd: aaveAccount.account.totalCollateralUsd,
          totalDebtUsd: aaveAccount.account.totalDebtUsd,
          availableBorrowsUsd: aaveAccount.account.availableBorrowsUsd,
          currentLiquidationThreshold: aaveAccount.account.currentLiquidationThreshold,
          ltv: aaveAccount.account.ltv,
          healthFactor: aaveAccount.account.healthFactor,
          asOf: aaveAccount.asOf
        }
      : null
  };

  setCopilotQuestion('');
  setCopilotLoading(true);

  setCopilotMessages(previous => [
    ...previous,
    { role: 'user', content: question }
  ]);

  try {
    const response = await fetch('/api/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: conversation,
        accountContext
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Crossflow AI could not complete your request.');
    }

    const answer = data.answer || 'I could not generate a response. Please try again.';


    setCopilotMessages(previous => [
      ...previous,
      { role: 'assistant', content: answer }
    ]);
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : 'Something went wrong. Please try again.';


    setCopilotMessages(previous => [
      ...previous,
      { role: 'assistant', content: `I couldn't respond: ${message}` }
    ]);
  } finally {
    setCopilotLoading(false);
  }
};  const [range, setRange] = useState('7D');
  const [performanceSnapshots, setPerformanceSnapshots] = useState<Array<{ timestamp: number; value: number }>>([]);
  const [performanceReady, setPerformanceReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('crossflow-performance-v1');
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.every(item =>
            item &&
            typeof item.timestamp === 'number' &&
            typeof item.value === 'number' &&
            Number.isFinite(item.timestamp) &&
            Number.isFinite(item.value)
          )
        ) {
          setPerformanceSnapshots(parsed.slice(-10000));
        }
      }
    } catch (error) {
      console.error('Unable to load portfolio performance history:', error);
    } finally {
      setPerformanceReady(true);
    }
  }, []);

  useEffect(() => {
    if (!performanceReady) return;
    try {
      window.localStorage.setItem(
        'crossflow-performance-v1',
        JSON.stringify(performanceSnapshots)
      );
    } catch (error) {
      console.error('Unable to save portfolio performance history:', error);
    }
  }, [performanceSnapshots, performanceReady]);
  const [hidden, setHidden] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSelected, setSearchSelected] = useState(0);
  const { account, totals, hydrated, execute, reset } = useDemoAccount();
  const cash = totals.walletUsd;
  const positionsState = account.positions;
  const selectedDemoNetwork = demoNetworkNames[selectedAaveNetwork] ?? 'Arbitrum';
  const selectedDemoPositions = positionsState.filter(
    p => p.network === selectedDemoNetwork
  );
  const selectedDemoRisk = accountTotalsForNetwork(account, selectedDemoNetwork);
  const selectedDemoCollateralUsd = selectedDemoPositions.reduce(
    (sum, p) => sum + (p.supplied + p.accruedSupplyInterest) *
      (demoMarkets.find(m => m.asset === p.asset)?.priceUsd ?? 0),
    0
  );
  const selectedDemoDebtUsd = selectedDemoPositions.reduce(
    (sum, p) => sum + (p.borrowed + p.accruedBorrowInterest) *
      (demoMarkets.find(m => m.asset === p.asset)?.priceUsd ?? 0),
    0
  );
  const [action, setAction] = useState<DemoAction|null>(null);
  const [actionNetwork, setActionNetwork] = useState('X Layer');
  const [destinationNetwork, setDestinationNetwork] = useState('Ethereum');
  const [sourceNetwork, setSourceNetwork] = useState('X Layer');
  const [asset, setAsset] = useState('USDC');
  const selectedActionMarket = demoMarkets.find(m => m.asset === asset);
  const actionPosition = positionsState.find(
    p => p.asset === asset && p.network === actionNetwork
  );
  const actionNetworkBalance =
    account.networkWallet?.[actionNetwork]?.[asset as DemoAsset] ?? 0;
  const actionRisk = accountTotalsForNetwork(account, actionNetwork);
  const [amount, setAmount] = useState('100');

  const groups = useMemo(() => [...new Set(nav.map(n => n.section))], []);

  const searchItems = [
    ...nav.map(item => ({
      title: item.label,
      detail: item.section + ' section',
      category: 'Navigation',
      target: item.label,
      keywords: item.label + ' ' + item.section,
    })),
    ...markets.map(item => ({
      title: item.asset,
      detail: item.symbol + ' | ' + item.network + ' | Supply APY ' + item.supply,
      category: 'Market',
      target: 'Markets',
      keywords: item.asset + ' ' + item.symbol + ' ' + item.network + ' market supply borrow',
    })),
    ...positionsState.map(item => ({
      title: item.asset + ' position',
      detail: item.network + ' | Supplied ' + item.supplied + ' | Borrowed ' + item.borrowed,
      category: 'Position',
      target: 'Positions',
      keywords: item.asset + ' ' + item.name + ' ' + item.network + ' position supplied borrowed',
    })),
    ...account.ledger.filter(item => item.action !== 'InterestAccrual').map(item => ({
      title: item.action + ' ' + item.asset,
      detail: item.network + ' | ' + item.amount + ' | ' + item.description,
      category: 'Transaction',
      target: 'Transactions',
      keywords: item.action + ' ' + item.asset + ' ' + item.network + ' ' + item.description,
    })),
    ...aaveMarkets.map(item => ({
      title: item.symbol + ' Aave market',
      detail: 'Aave | ' + aaveNetwork + ' | Supply ' + item.supplyAprPercent + '% | Borrow ' + item.variableBorrowAprPercent + '%',
      category: 'Live market',
      target: 'Markets',
      keywords: item.symbol + ' Aave ' + aaveNetwork + ' market liquidity supply borrow',
    })),
    { title: 'Supply assets', detail: 'Add assets to your supplied positions', category: 'Quick action', target: 'Supply', keywords: 'deposit lend supply earn' },
    { title: 'Borrow assets', detail: 'Borrow against supplied collateral', category: 'Quick action', target: 'Borrow', keywords: 'loan debt borrow collateral' },
    { title: 'Repay debt', detail: 'Manage outstanding borrowing', category: 'Quick action', target: 'Repay', keywords: 'pay repay debt loan' },
    { title: 'Withdraw assets', detail: 'Withdraw supplied assets', category: 'Quick action', target: 'Withdraw', keywords: 'withdraw remove assets' },
    { title: 'Cross-chain transfers', detail: 'View cross-chain activity', category: 'Quick action', target: 'Cross-chain', keywords: 'bridge transfer chain network' },
  ];

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredSearchItems = normalizedSearch
    ? searchItems.filter(item =>
        (item.title + ' ' + item.detail + ' ' + item.category + ' ' + item.keywords)
          .toLowerCase().includes(normalizedSearch)
      ).slice(0, 12)
    : searchItems.filter(item => item.category === 'Navigation' || item.category === 'Quick action').slice(0, 10);

  const chooseSearchResult = useCallback((target: string) => {
    setActive(target);
    setSearchOpen(false);
    setSearchQuery('');
    setSearchSelected(0);
  }, [setActive]);

  useEffect(() => {
    const handleSearchKeys = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
        setSearchSelected(0);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleSearchKeys);
    return () => window.removeEventListener('keydown', handleSearchKeys);
  }, []);

  useEffect(() => {
    setSearchSelected(0);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchOpen) return;
    const handleResultKeys = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSearchSelected(current => Math.min(current + 1, filteredSearchItems.length - 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSearchSelected(current => Math.max(current - 1, 0));
      } else if (event.key === 'Enter' && filteredSearchItems[searchSelected]) {
        event.preventDefault();
        chooseSearchResult(filteredSearchItems[searchSelected].target);
      }
    };
    window.addEventListener('keydown', handleResultKeys);
    return () => window.removeEventListener('keydown', handleResultKeys);
  }, [searchOpen, filteredSearchItems, searchSelected, chooseSearchResult]);
  const supplied = totals.supplied;
  const borrowed = totals.borrowed;
  const scenarioSupply = Math.max(0, Number(simSupply) || 0);
const scenarioBorrow = Math.max(0, Number(simBorrow) || 0);
const priceChange = Number(simPriceChange) || 0;
const borrowApy = Math.max(0, Number(simBorrowApy) || 0);
const durationDays = Math.max(0, Number(simDuration) || 0);

const projectedCollateral = Math.max(
  0,
  (totals.collateralUsd + scenarioSupply * 0.9) * (1 + priceChange / 100)
);

const projectedDebt =
  borrowed + scenarioBorrow +
  (borrowed + scenarioBorrow) * (borrowApy / 100) * (durationDays / 365);

const projectedLtv = projectedCollateral > 0
  ? (projectedDebt / projectedCollateral) * 100
  : 0;

const remainingCapacity = Math.max(
  0,
  projectedCollateral * 0.9 - projectedDebt
);
  const total = totals.netWorth;

  useEffect(() => {
    if (!hydrated || !performanceReady) return;
    const now = Date.now();
    setPerformanceSnapshots(current => {
      const latest = current[current.length - 1];
      if (latest && Math.abs(latest.value - total) < 0.01 && now - latest.timestamp < 300000) return current;
      return [...current, { timestamp: now, value: total }].slice(-10000);
    });
  }, [total, hydrated, performanceReady]);

  const rangeDuration: Record<string, number> = {
    '24H': 86400000, '7D': 604800000, '1M': 2592000000,
    '3M': 7776000000, '1Y': 31536000000, 'ALL': 0,
  };
  const cutoff = range === 'ALL' ? 0 : Date.now() - rangeDuration[range];
  const visibleSnapshots = performanceSnapshots.filter(snapshot => snapshot.timestamp >= cutoff);
  const chartData = visibleSnapshots.map(snapshot => ({
    day: range === '24H'
      ? new Date(snapshot.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : new Date(snapshot.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    timestamp: snapshot.timestamp,
    value: snapshot.value,
  }));
  const chartLatestValue = chartData.length ? chartData[chartData.length - 1].value : total;
  const chartFirstValue = chartData.length ? chartData[0].value : total;
  const performanceChange = chartLatestValue - chartFirstValue;
  const performancePercent = chartFirstValue !== 0 ? performanceChange / chartFirstValue * 100 : 0;
  const hasPerformanceHistory = chartData.length > 1;
  const netInterest = positionsState.reduce((sum, p) => {
  const price = demoMarkets.find(m => m.asset === p.asset)?.priceUsd ?? 0;
  return sum + (p.accruedSupplyInterest - p.accruedBorrowInterest) * price;
}, 0);
  const fmt = (n: number) => hidden ? '********' : usd(n);

const executeAction = async () => {
  const actionInput = {
    action: action as DemoAction,
    asset: asset as DemoAsset,
    amount: Number(amount),
    sourceNetwork,
    destinationNetwork,
    network: actionNetwork,
  };

  if (action === 'Borrow') {
    try {
      const selectedMarket = demoMarkets.find(
        (market) => market.asset === asset
      );

      if (!selectedMarket) {
        setNotice('Unable to find the selected asset market.');
        return;
      }

      const requestedUsd = Number(amount) * selectedMarket.priceUsd;
      const capacityCents = Math.round(actionRisk.borrowCapacity * 100);
      const requestedCents = Math.round(requestedUsd * 100);

      if (
        !Number.isFinite(requestedUsd) ||
        !Number.isSafeInteger(capacityCents) ||
        !Number.isSafeInteger(requestedCents) ||
        capacityCents < 0 ||
        requestedCents < 0
      ) {
        setNotice('Invalid borrowing amount or capacity.');
        return;
      }

      const response = await fetch('/api/tapeout/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capacityCents: String(capacityCents),
          requestedCents: String(requestedCents),
        }),
      });

      const eligibility = await response.json();

      if (
        !response.ok ||
        eligibility.success !== true ||
        !['ALLOW', 'DENY'].includes(eligibility.decision)
      ) {
        setNotice(
          eligibility.error ||
          'X Layer eligibility check failed. Borrowing was not processed.'
        );
        return;
      }

      if (eligibility.decision === 'DENY') {
        setNotice('Borrow denied by X Layer Circuit #2. Your request exceeds your available borrowing capacity.');
        return;
      }

      const result = execute(actionInput);

      if (!result.ok) {
        setNotice(result.error);
        return;
      }

      setNotice(
        `${result.transaction.description}. Approved by X Layer Circuit #2. Recorded in the simulation ledger only; no lending transaction was sent.`
      );
      setAction(null);
      return;
    } catch (error) {
      console.error('Borrow eligibility check failed:', error);
      setNotice('Unable to verify borrowing eligibility on X Layer. Borrowing was not processed.');
      return;
    }
  }

  const result = execute(actionInput);

  if (!result.ok) {
    setNotice(result.error);
    return;
  }

  setNotice(
    `${result.transaction.description}. Recorded in the simulation ledger only; no blockchain transaction was sent.`
  );
  setAction(null);
};

  return <main className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand"><Link href="/" aria-label="Crossflow home"><Brand className="dashboard-brand" /></Link><button className="icon-button close-mobile" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">C</div><div><strong>Personal workspace</strong><small>Paper trading account</small></div><ChevronDown size={15}/></div>
      <nav className="side-nav">
        {groups.map(group => <div className="nav-group" key={group}><div className="nav-label">{group}</div>{nav.filter(n => n.section === group).map(item => { const Icon = item.icon; return <button key={item.label} onClick={() => { setActive(item.label); setMobileNav(false); }} className={`nav-link ${active === item.label ? 'active' : ''}`}><Icon size={17}/><span>{item.label}</span>{item.label === 'AI Copilot' && <span className="nav-new">NEW</span>}</button>; })}</div>)}
      </nav>
      <div className="sidebar-bottom"><div className="network-status"><span className="status-dot"/><div><strong>Networks operational</strong><small>3 networks monitored</small></div></div><button className="nav-link muted" onClick={() => setNotice('Help centre is coming soon.')}><LifeBuoy size={17}/>Help & support</button><div className="sidebar-footer">Copyright © 2026 Crossflow <span>v0.1.0</span></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}

    <section className="main-area">
      {searchOpen && <div
  role="dialog"
  aria-modal="true"
  aria-label="Search Crossflow"
  onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}
  style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(2,6,12,0.76)', backdropFilter: 'blur(7px)', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 'min(14vh,110px) 18px 24px' }}
>
  <div style={{ width: 'min(640px, 100%)', maxHeight: 'min(680px, 76vh)', overflow: 'hidden', border: '1px solid rgba(148,163,184,0.24)', borderRadius: 18, background: '#101a25', boxShadow: '0 24px 90px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '17px 19px', borderBottom: '1px solid rgba(148,163,184,0.16)' }}>
      <Search size={19} color="#a3e635" />
      <input
        autoFocus
        value={searchQuery}
        onChange={event => setSearchQuery(event.target.value)}
        placeholder="Search sections, assets, markets, positions, transactions..."
        aria-label="Search all of Crossflow"
        style={{ flex: 1, minWidth: 0, border: 0, outline: 0, background: 'transparent', color: '#f8fafc', fontSize: 15 }}
      />
      <button onClick={() => setSearchOpen(false)} aria-label="Close search" style={{ border: '1px solid rgba(148,163,184,0.2)', borderRadius: 7, padding: '5px 8px', background: 'rgba(148,163,184,0.08)', color: '#cbd5e1', cursor: 'pointer' }}>ESC</button>
    </div>
    <div style={{ padding: '12px 12px 8px', overflowY: 'auto' }}>
      <div style={{ padding: '3px 9px 10px', color: '#8493a5', fontSize: 11, letterSpacing: '0.1em', fontWeight: 700 }}>
        {normalizedSearch ? 'SEARCH RESULTS' : 'QUICK ACCESS'}
      </div>
      {filteredSearchItems.length ? filteredSearchItems.map((item, index) => (
        <button
          key={item.category + '-' + item.title + '-' + index}
          onMouseEnter={() => setSearchSelected(index)}
          onClick={() => chooseSearchResult(item.target)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '12px 11px', marginBottom: 3, border: 0, borderRadius: 10, background: searchSelected === index ? 'rgba(163,230,53,0.11)' : 'transparent', color: '#f8fafc', cursor: 'pointer' }}
        >
          <span style={{ width: 34, height: 34, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 9, background: 'rgba(148,163,184,0.1)', color: '#a3e635' }}><Search size={15}/></span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: 13 }}>{item.title}</strong>
            <small style={{ display: 'block', marginTop: 4, color: '#91a0b2', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.detail}</small>
          </span>
          <span style={{ color: '#8493a5', fontSize: 10, whiteSpace: 'nowrap' }}>{item.category}</span>
          <span style={{ color: '#a3e635', fontSize: 15 }}>↵</span>
        </button>
      )) : (
        <div style={{ padding: '30px 12px', textAlign: 'center', color: '#91a0b2', fontSize: 13 }}>
          No matches found. Try an asset, network, action or section name.
        </div>
      )}
    </div>
    <div style={{ padding: '11px 17px', borderTop: '1px solid rgba(148,163,184,0.14)', color: '#8493a5', fontSize: 11 }}>
      ↑ ↓ Navigate <span style={{ margin: '0 10px' }}>↵ Open section</span> Esc Close
    </div>
  </div>
</div>}
<header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{active}</strong></div></div><div className="topbar-actions"><button className="search-trigger" onClick={() => { setSearchOpen(true); setSearchSelected(0); }}><Search size={16}/><span>Search anything</span><kbd>Ctrl K</kbd></button><XLayerWallet /><button className="icon-button notification-button" onClick={() => setActive('Notifications')} aria-label="Notifications"><Bell size={18}/><i/></button></div></header>

      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> YOUR FINANCIAL COMMAND CENTRE</div><h1>{active}<span className="green-period">.</span></h1><p>Here&apos;s what&apos;s happening across your cross-chain portfolio.</p></div><div className="heading-date">Saturday, November 29, 2026</div></div>

        <div className="demo-banner"><span className="demo-icon"><Activity size={15}/></span><span><strong>Paper Trading Mode</strong> - virtual balances and illustrative market rates. No real funds or blockchain transactions.</span><button onClick={() => setNotice('Live wallet and market data will appear after integrations are connected.')}>Learn more <ExternalLink size={12}/></button></div>
{active === 'Cross-chain' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Cross-chain transfer tracker</h3>
      <p>Track simulated asset movements between supported networks.</p>
    </div>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Total transfers</span></div>
      <div className="stat-value">
        {account.transactions.filter((tx) => tx.action === 'Transfer').length}
      </div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Transferred value</span></div>
      <div className="stat-value">
        {usd(account.transactions
          .filter((tx) => tx.action === 'Transfer')
          .reduce((sum, tx) => sum + tx.usdValue, 0))}
      </div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Supported networks</span></div>
      <div className="stat-value">3</div>
    </div>

    <div className="stat-card primary-stat">
      <div className="stat-top"><span>Transfer mode</span></div>
      <div className="stat-value positive-text">Paper trading</div>
    </div>
  </div>

  <div className="cross-chain-transfer-action">
    <button className="sim-submit" onClick={() => { setAsset('USDC'); setAmount('100'); setAction('Transfer'); }}>Transfer assets</button>
  </div>

  <div className="panel-heading">
    <div>
      <h3>Transfer history</h3>
      <p>Your recorded cross-chain simulation activity.</p>
    </div>
  </div>

  <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>ASSET</th>
          <th>ROUTE</th>
          <th>AMOUNT</th>
          <th>USD VALUE</th>
          <th>STATUS</th>
          <th>DATE</th>
        </tr>
      </thead>
      <tbody>
        {account.transactions
          .filter((tx) => tx.action === 'Transfer')
          .map((tx) => (
            <tr key={tx.id}>
              <td><AssetLabel symbol={tx.asset} /></td>
              <td>
                {tx.description
                  .replace(/^Transferred .* from /, '')
                  .replace(' to ', ' -> ')
                  .replace(/ \(simulation\)$/, '')}
              </td>
              <td>{tx.amount} {tx.asset}</td>
              <td>{usd(tx.usdValue)}</td>
              <td><Pill kind="positive">Recorded</Pill></td>
              <td>{new Date(tx.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        {account.transactions.filter((tx) => tx.action === 'Transfer').length === 0 && (
          <tr>
            <td colSpan={6}>No simulated transfers recorded yet.</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    Transfer records come from your local simulation ledger. No bridge contract or live blockchain transfer is connected.
  </div>
</section>}

{active === 'Opportunity Finder' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Supply opportunities</h3>
      <p>Compare estimated supply returns and borrowing costs across demo markets.</p>
    </div>
    <Pill kind="neutral">Illustrative rates</Pill>
  </div>

  <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>RANK</th>
          <th>ASSET</th>
          <th>NETWORK</th>
          <th>SUPPLY APY</th>
          <th>BORROW APY</th>
          <th>RATE SPREAD</th>
          <th>COLLATERAL FACTOR</th>
        </tr>
      </thead>
      <tbody>
        {markets.map((market) => {
          const supplyRate = Number(market.supply.replace('%', ''));
          const borrowRate = Number(market.borrow.replace('%', ''));
          const spread = supplyRate - borrowRate;
          const marketData = demoMarkets.find(
            (item) => item.asset === market.asset
          );

          return {
            ...market,
            supplyRate,
            borrowRate,
            spread,
            collateralFactor: marketData?.collateralFactor ?? 0,
          };
        }).sort((a, b) => b.spread - a.spread)
          .map((market, index) => (
            <tr key={market.asset}>
              <td>#{index + 1}</td>
              <td>
                <AssetLabel symbol={market.asset} />
                <div className="muted">{market.symbol}</div>
              </td>
              <td>{market.network}</td>
              <td><span className="positive-text">{market.supply}</span></td>
              <td>{market.borrow}</td>
              <td>
                <span className={market.spread >= 0 ? 'positive-text' : 'negative-text'}>
                  {market.spread >= 0 ? '+' : ''}
                  {market.spread.toFixed(2)}%
                </span>
              </td>
              <td>{(market.collateralFactor * 100).toFixed(0)}%</td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    Rankings use the illustrative supply-minus-borrow rate spread. Borrow APY is assumed to be 1.5 times supply APY. Rates are demo data, not live market quotes or personalized financial recommendations.
  </div>
</section>}
{active === 'Simulator' && <section className="panel table-panel" style={{ padding: 28, background: "linear-gradient(145deg, rgba(20,28,43,0.98), rgba(13,19,31,0.98))", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 20 }}>
  <div className="panel-heading">
    <div>
      <h3>Borrowing scenario simulator</h3>
      <p>Adjust hypothetical conditions and see their impact on your cross-chain portfolio instantly.</p>
    </div>
    <Pill kind="neutral">Simulation only</Pill>
  </div>

  <div className="panel-heading" style={{ marginTop: 30, paddingBottom: 14, borderBottom: "1px solid rgba(148,163,184,0.14)" }}>
    <div>
      <h3>Current position</h3>
      <p>Your existing demo account values, before this scenario.</p>
    </div>
  </div>

  <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginTop: 16 }}>
    <div className="stat-card" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "rgba(30,41,59,0.48)", border: "1px solid rgba(148,163,184,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <div className="stat-top"><span>Current supplied</span></div>
      <div className="stat-value">{usd(supplied)}</div>
    </div>
    <div className="stat-card" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "rgba(30,41,59,0.48)", border: "1px solid rgba(148,163,184,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <div className="stat-top"><span>Current borrowed</span></div>
      <div className="stat-value">{usd(borrowed)}</div>
    </div>
  </div>

  <div className="panel-heading" style={{ marginTop: 34, paddingBottom: 14, borderBottom: "1px solid rgba(148,163,184,0.14)" }}>
    <div>
      <h3>Scenario assumptions</h3>
      <p>Change any value to recalculate the projected outcomes automatically.</p>
    </div>
    <button className="subtle-button" onClick={() => {
      setSimSupply('0');
      setSimBorrow('0');
      setSimPriceChange('0');
      setSimBorrowApy('5');
      setSimDuration('30');
    }}>
      Reset scenario
    </button>
  </div>

  <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 18,
    marginTop: 18
  }}>
    <label style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, padding: 16, borderRadius: 14, background: "rgba(30,41,59,0.32)", border: "1px solid rgba(148,163,184,0.12)" }}>
      <span>Additional USDC supply (USD)</span>
      <input
        type="number"
        min="0"
        value={simSupply}
        onChange={e => setSimSupply(e.target.value)}
        placeholder="e.g. 1000"
        style={{ width: "100%", boxSizing: "border-box", minHeight: 46, padding: "11px 13px", borderRadius: 10, background: "rgba(15,23,42,0.72)", border: "1px solid rgba(148,163,184,0.22)", fontSize: 15 }}
      />
      <span className="muted">Hypothetical additional collateral</span>
    </label>

    <label style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, padding: 16, borderRadius: 14, background: "rgba(30,41,59,0.32)", border: "1px solid rgba(148,163,184,0.12)" }}>
      <span>Additional USDC borrowing (USD)</span>
      <input
        type="number"
        min="0"
        value={simBorrow}
        onChange={e => setSimBorrow(e.target.value)}
        placeholder="e.g. 500"
        style={{ width: "100%", boxSizing: "border-box", minHeight: 46, padding: "11px 13px", borderRadius: 10, background: "rgba(15,23,42,0.72)", border: "1px solid rgba(148,163,184,0.22)", fontSize: 15 }}
      />
      <span className="muted">Hypothetical additional debt</span>
    </label>

    <label style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, padding: 16, borderRadius: 14, background: "rgba(30,41,59,0.32)", border: "1px solid rgba(148,163,184,0.12)" }}>
      <span>Collateral price change (%)</span>
      <input
        type="number"
        min="-100"
        max="100"
        value={simPriceChange}
        onChange={e => setSimPriceChange(e.target.value)}
        placeholder="e.g. -20"
        style={{ width: "100%", boxSizing: "border-box", minHeight: 46, padding: "11px 13px", borderRadius: 10, background: "rgba(15,23,42,0.72)", border: "1px solid rgba(148,163,184,0.22)", fontSize: 15 }}
      />
      <span className="muted">Model a collateral market movement</span>
    </label>

    <label style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, padding: 16, borderRadius: 14, background: "rgba(30,41,59,0.32)", border: "1px solid rgba(148,163,184,0.12)" }}>
      <span>Borrow APY (%)</span>
      <input
        type="number"
        min="0"
        value={simBorrowApy}
        onChange={e => setSimBorrowApy(e.target.value)}
        placeholder="e.g. 5"
        style={{ width: "100%", boxSizing: "border-box", minHeight: 46, padding: "11px 13px", borderRadius: 10, background: "rgba(15,23,42,0.72)", border: "1px solid rgba(148,163,184,0.22)", fontSize: 15 }}
      />
      <span className="muted">Annualized borrowing rate assumption</span>
    </label>

    <label style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, padding: 16, borderRadius: 14, background: "rgba(30,41,59,0.32)", border: "1px solid rgba(148,163,184,0.12)" }}>
      <span>Simulation duration (days)</span>
      <input
        type="number"
        min="0"
        value={simDuration}
        onChange={e => setSimDuration(e.target.value)}
        placeholder="e.g. 30"
        style={{ width: "100%", boxSizing: "border-box", minHeight: 46, padding: "11px 13px", borderRadius: 10, background: "rgba(15,23,42,0.72)", border: "1px solid rgba(148,163,184,0.22)", fontSize: 15 }}
      />
      <span className="muted">Period used for estimated interest</span>
    </label>
  </div>

  <div className="panel-heading" style={{ marginTop: 38, paddingBottom: 14, borderBottom: "1px solid rgba(148,163,184,0.14)" }}>
    <div>
      <h3>Projected outcomes</h3>
      <p>Estimated results based on your current position and scenario assumptions.</p>
    </div>
    <Pill kind="neutral">Live scenario preview</Pill>
  </div>

  <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))", gap: 14, marginTop: 18 }}>
    <div className="stat-card" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "rgba(30,41,59,0.48)", border: "1px solid rgba(148,163,184,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <div className="stat-top"><span>Projected supplied</span></div>
      <div className="stat-value">{usd(supplied + scenarioSupply)}</div>
    </div>

    <div className="stat-card" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "rgba(30,41,59,0.48)", border: "1px solid rgba(148,163,184,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <div className="stat-top"><span>Projected debt</span></div>
      <div className="stat-value">{usd(projectedDebt)}</div>
    </div>

    <div className="stat-card" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "rgba(30,41,59,0.48)", border: "1px solid rgba(148,163,184,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <div className="stat-top"><span>Projected collateral value</span></div>
      <div className="stat-value">{usd(projectedCollateral)}</div>
    </div>

    <div className="stat-card" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "rgba(30,41,59,0.48)", border: "1px solid rgba(148,163,184,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <div className="stat-top"><span>Projected LTV</span></div>
      <div className="stat-value">{projectedLtv.toFixed(2)}%</div>
    </div>

    <div className="stat-card primary-stat" style={{ minWidth: 0, padding: 20, borderRadius: 16, background: "linear-gradient(135deg, rgba(16,185,129,0.16), rgba(30,41,59,0.62))", border: "1px solid rgba(16,185,129,0.32)", boxShadow: "0 8px 26px rgba(0,0,0,0.14)" }}>
      <div className="stat-top"><span>Remaining borrowing capacity</span></div>
      <div className="stat-value">{usd(remainingCapacity)}</div>
    </div>
  </div>

  <div className="stat-card" style={{ marginTop: 20, padding: 22, borderRadius: 16, background: "rgba(30,41,59,0.38)", border: "1px solid rgba(148,163,184,0.18)" }}>
    <div className="stat-top"><span>Scenario risk assessment</span></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
      <Pill kind={
        projectedCollateral <= 0 && projectedDebt > 0 ? 'negative' :
        projectedDebt > projectedCollateral * 0.9 ? 'negative' :
        remainingCapacity <= projectedCollateral * 0.09 ? 'neutral' : 'positive'
      }>
        {projectedCollateral <= 0 && projectedDebt > 0 ? 'No collateral backing' :
         projectedDebt > projectedCollateral * 0.9 ? 'Above modeled borrowing capacity' :
         remainingCapacity <= projectedCollateral * 0.09 ? 'Low borrowing headroom' :
         'Within modeled capacity'}
      </Pill>
      <span className="muted">
        {projectedCollateral <= 0 && projectedDebt > 0
          ? 'The scenario has debt but no modeled collateral value.'
          : projectedDebt > projectedCollateral * 0.9
            ? 'Projected debt exceeds the illustrative 90% borrowing limit.'
            : remainingCapacity <= projectedCollateral * 0.09
              ? 'Little borrowing capacity remains under the illustrative assumptions.'
              : 'The scenario remains within the illustrative borrowing limit.'}
      </span>
    </div>
  </div>

  <div className="modal-note" style={{ marginTop: 20 }}>
    <ShieldCheck size={14}/>
    Scenario calculations assume additional supply and borrowing are in USDC, with a 90% collateral factor. Collateral price changes affect modeled collateral value; borrowing interest is estimated using the selected APY and duration. These projections do not modify your demo account or execute blockchain transactions. They are illustrative, not live protocol risk measurements.
  </div>
</section>}
{active === 'AI Copilot' && <section className="panel table-panel" style={{ minHeight: 650, display: 'flex', flexDirection: 'column' }}>
  <div className="panel-heading">
    <div>
      <h3>Crossflow AI Copilot</h3>
      <p>Your intelligent DeFi assistant. Ask questions and explore strategies.</p>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Pill kind="neutral">Crossflow AI</Pill>
      <button className="subtle-button" onClick={() => {
        setCopilotMessages([]);

        setCopilotQuestion('');
      }}>
        New chat
      </button>
    </div>
  </div>

  <div style={{ flex: 1, minHeight: 360, maxHeight: 520, overflowY: 'auto', padding: '24px 12px', display: 'flex', flexDirection: 'column', gap: 18 }}>
    {copilotMessages.length === 0 ? (
      <div style={{ margin: 'auto', maxWidth: 520, textAlign: 'center', padding: '40px 12px' }}>
        <div style={{ width: 54, height: 54, borderRadius: 18, background: 'rgba(166, 255, 77, 0.12)', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>
          <Sparkles size={26} />
        </div>
        <h2 style={{ fontSize: 25, marginBottom: 10 }}>Your DeFi intelligence starts here.</h2>
        <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
          Ask Crossflow about lending, borrowing, collateral, portfolio risk and DeFi strategies.
        </p>
      </div>
    ) : (
      copilotMessages.map((message, index) => (
        <div key={index} style={{
          alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
          maxWidth: '82%',
          padding: '14px 17px',
          borderRadius: 16,
          background: message.role === 'user' ? 'rgba(166, 255, 77, 0.12)' : 'var(--card)',
          border: '1px solid var(--border)',
          lineHeight: 1.7,
          whiteSpace: 'pre-wrap'
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 7, color: 'var(--muted)' }}>
            {message.role === 'user' ? 'YOU' : 'CROSSFLOW AI'}
          </div>
          {message.role === 'assistant' ? (
            <div className="copilot-markdown" style={{ whiteSpace: 'normal' }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (
            <div style={{ whiteSpace: 'pre-wrap' }}>
              {message.content}
            </div>
          )}
        </div>
      ))
    )}
  </div>

  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      <button className="subtle-button" onClick={() => setCopilotQuestion('What is my current LTV?')}>Analyse my LTV</button>
      <button className="subtle-button" onClick={() => setCopilotQuestion('What is my borrowing capacity?')}>Borrowing capacity</button>
      <button className="subtle-button" onClick={() => setCopilotQuestion('Summarize my portfolio')}>Portfolio summary</button>
    </div>

    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      <input
        type="text"
        value={copilotQuestion}
        onChange={e => setCopilotQuestion(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !copilotLoading) askCopilot();
        }}
        placeholder="Message Crossflow AI..."
        style={{ flex: 1, minWidth: 0, padding: '15px 17px', borderRadius: 12 }}
      />
      <button className="sim-submit" style={{ width: "auto", minWidth: 110, flexShrink: 0 }} onClick={askCopilot} disabled={!copilotQuestion.trim() || copilotLoading}>
        <Sparkles size={16}/> {copilotLoading ? "Thinking..." : "Send"}
      </button>
    </div>

    <p style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'center', marginTop: 14 }}>
      AI-generated assistance - Uses available Aave account snapshots when connected - Read-only; does not execute blockchain transactions
    </p>
  </div>
</section>}
{active === 'Notifications' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Notifications</h3>
      <p>Important updates about your Crossflow account and positions.</p>
    </div>
    <Pill kind={riskNotificationRead ? 'neutral' : 'positive'}>
      {riskNotificationRead ? 'All caught up' : '1 unread'}
    </Pill>
  </div>

  <div style={{
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: 18
  }}>
    <button
      onClick={markAllNotificationsRead}
      disabled={riskNotificationRead}
    >
      Mark all as read
    </button>
  </div>

  <div
    className="insight-card risk-insight"
    style={{
      opacity: riskNotificationRead ? 0.75 : 1,
      borderLeft: riskNotificationRead
        ? undefined
        : '3px solid var(--accent)'
    }}
  >
    <div className="insight-top">
      <span className="insight-type">
        <i className="insight-dot amber-dot"/> RISK MONITOR
        {!riskNotificationRead && (
          <span style={{
            marginLeft: 8,
            fontSize: 10,
            fontWeight: 700,
            color: 'var(--accent)'
          }}>
            NEW
          </span>
        )}
      </span>
      <span className="insight-time">Current account</span>
    </div>

    <h4>Borrowing position update</h4>
    <p>
      Your current demo debt is {usd(borrowed)} against supplied assets of {usd(supplied)}.
      Your borrowing capacity is calculated using the illustrative collateral factor of each supplied asset, adjusted for outstanding debt.
    </p>

    <div style={{
      display: 'flex',
      gap: 12,
      alignItems: 'center',
      flexWrap: 'wrap',
      marginTop: 14
    }}>
      <button onClick={() => setActive('Risk Centre')}>
        View Risk Centre <ArrowUpRight size={13}/>
      </button>

      <button onClick={toggleRiskNotificationRead}>
        {riskNotificationRead ? 'Mark as unread' : 'Mark as read'}
      </button>
    </div>
  </div>

  <div className="modal-note" style={{ marginTop: 20 }}>
    <ShieldCheck size={14}/>
    Notifications are generated from local demo account data.
    They are not live blockchain alerts.
  </div>
</section>}
{active === 'Settings' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Workspace settings</h3>
      <p>Manage your Crossflow demo environment and preferences.</p>
    </div>
    <Pill kind="positive">Active workspace</Pill>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Account mode</span></div>
      <div className="stat-value">Paper Trading</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Wallet balance</span></div>
      <div className="stat-value">{usd(cash)}</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Ledger entries</span></div>
      <div className="stat-value">{account.transactions.length}</div>
    </div>
    <div className="stat-card primary-stat">
      <div className="stat-top"><span>Storage</span></div>
      <div className="stat-value">Local browser</div>
    </div>
  </div>

  <div className="panel-heading" style={{ marginTop: 24 }}>
    <div>
      <h3>Network and integration status</h3>
      <p>Current prototype connection status.</p>
    </div>
  </div>

  <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>NETWORK / SERVICE</th>
          <th>STATUS</th>
          <th>DETAILS</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>X Layer</td>
          <td><Pill kind="neutral">Pending</Pill></td>
          <td>Wallet and blockchain integration not connected.</td>
        </tr>
        <tr>
          <td>Ethereum</td>
          <td><Pill kind="neutral">Demo only</Pill></td>
          <td>No live network connection.</td>
        </tr>
        <tr>
          <td>Cross-chain bridge</td>
          <td><Pill kind="neutral">Pending</Pill></td>
          <td>Route preview only.</td>
        </tr>
        <tr>
          <td>AI Copilot</td>
          <td><Pill kind="positive">Local prototype</Pill></td>
          <td>Rule-based responses using demo account data.</td>
        </tr>
      </tbody>
    </table>
  </div>


  <div className="panel-heading" style={{ marginTop: 24 }}>
    <div>
      <h3>Demo account management</h3>
      <p>Reset your virtual balances and transaction history.</p>
    </div>
  </div>

  <button
    className="subtle-button"
    onClick={() => {
      if (window.confirm('Reset your demo account to its initial virtual balances?')) {
        reset();
        setNotice('Demo account reset to its initial virtual balances.');
      }
    }}
  >
    Reset demo account
  </button>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    Crossflow currently operates in paper-trading mode. No real funds, wallet connections or blockchain transactions are involved.
  </div>
</section>}
        {active === 'Markets' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Aave V3 - {selectedAaveNetworkName}</h3>
      <p>Live reserve data retrieved from Aave V3 on {selectedAaveNetworkName}</p>
    </div>
    <Pill kind="neutral">{aaveLoading ? 'Updating...' : 'Live on-chain data'}</Pill>
  </div>

  <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
    <label htmlFor="aave-network-select" className="metric-note">Aave network</label>
    <select
      id="aave-network-select"
      value={selectedAaveNetwork}
      onChange={(event) => {
        setSelectedAaveNetwork(event.target.value);
        setActionNetwork(demoNetworkNames[event.target.value] ?? 'Arbitrum');
      }}
      style={{
        background: '#111c29',
        color: '#e8eef7',
        border: '1px solid #34465a',
        borderRadius: 8,
        padding: '10px 14px',
        minWidth: 190
      }}
    >
      {aaveNetworkOptions.map(item => (
        <option key={item.id} value={item.id}>{item.name}</option>
      ))}
    </select>
  </div>
  <div className="metric-note" style={{ marginBottom: '16px' }}>
    {!address ? (
      <span>Connect your wallet to view your Aave account. Market data is publicly available.</span>
    ) : !aaveNetwork ? (
      <span>{aaveNetwork ? `Wallet connected on ${network?.name}. Aave V3 data is available for this network.` : `Wallet connected on ${network?.name ?? 'an unsupported network'}. Aave V3 is not configured for this network.`}</span>
    ) : (
      <span>Wallet connected on {network?.name}: {address.slice(0, 6)}...{address.slice(-4)}</span>
    )}
  </div>

  <div style={{ marginBottom: 24 }}>
    <div className="stat-grid">
      <div className="stat-card">
        <div className="stat-top"><span>Demo collateral supplied</span></div>
        <div className="stat-value">${selectedDemoCollateralUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
      </div>
      <div className="stat-card">
        <div className="stat-top"><span>Demo debt</span></div>
        <div className="stat-value">${selectedDemoDebtUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
      </div>
      <div className="stat-card">
        <div className="stat-top"><span>Available borrowing</span></div>
        <div className="stat-value">${selectedDemoRisk.borrowCapacity.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
      </div>
      <div className="stat-card primary-stat">
        <div className="stat-top"><span>Demo health factor</span></div>
        <div className="stat-value">{selectedDemoRisk.healthFactor === null ? 'N/A' : selectedDemoRisk.healthFactor.toFixed(2)}</div>
      </div>
    </div>
    <p className="metric-note" style={{ marginTop: 10 }}>
      Simulated Crossflow positions on {selectedDemoNetwork}. These figures are not live Aave account data. Public Aave market data below remains live.
    </p>
  </div>
  {aaveError && <p className="metric-note">{aaveError}</p>}

  {!aaveError && aaveMarkets.length === 0 && (
    <p className="metric-note">Loading Aave market data...</p>
  )}

  {aaveMarkets.length > 0 && <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>ASSET</th>
          <th>SUPPLY APR</th>
          <th>VARIABLE BORROW APR</th>
          <th>AVAILABLE LIQUIDITY*</th>
          <th>TOTAL SUPPLIED</th>
          <th>COLLATERAL LTV</th>
          <th>RESERVE STATUS</th>
        </tr>
      </thead>
      <tbody>
        {aaveMarkets.map((m) => {
          const isNativeUsdc =
            m.address.toLowerCase() === '0xaf88d065e77c8cc2239327c5edb3a432268e5831';
          const assetName = isNativeUsdc ? 'Native USDC' : m.symbol;

          return (
            <tr key={m.address}>
              <td>
                <strong>{assetName}</strong>
                <div className="metric-note">
                  {m.symbol === 'USDC.e' ? 'Bridged USDC' : selectedAaveNetworkName}
                </div>
              </td>
              <td><span className="positive-text">{m.supplyAprPercent}% APR</span></td>
              <td>{m.variableBorrowAprPercent}% APR</td>
              <td>{Number(m.availableLiquidity).toLocaleString(undefined, { maximumFractionDigits: 4 })}</td>
              <td>{Number(m.totalSupplied).toLocaleString(undefined, { maximumFractionDigits: 4 })}</td>
              <td>{m.ltvPercent}%</td>
              <td>
                {m.frozen
                  ? 'Frozen'
                  : !m.active
                    ? 'Inactive'
                    : 'Active'}
                <div className="metric-note">
                  Supply: {m.supplyEligibleByConfiguration ? 'Enabled' : 'Unavailable'}
                  {' - '}
                  Borrow: {m.borrowEligibleByConfiguration ? 'Enabled' : 'Unavailable'}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>}

  <MorphoMarkets chainId={network?.id ?? null} networkName={network?.name ?? 'Disconnected'} />

  <div className="table-footer">
    <span>*Underlying token balance held by the reserve aToken; not a guaranteed maximum withdrawal or borrowing amount.</span>
    <span>Rates shown as APR, not APY - Read-only market data</span>
  </div>
</section>}
        {(active === 'Supply' || active === 'Borrow') && <section className="panel table-panel">
          <div className="panel-heading"><div><h3>{active === 'Supply' ? 'Supply assets' : 'Borrow assets'}</h3><p>{active === 'Supply' ? 'Add virtual assets to your supplied positions and earn illustrative yield.' : 'Borrow against your supplied demo collateral using asset-specific collateral factors.'}</p></div><Pill kind="neutral">Paper trading</Pill></div>
          <div className="stat-grid">
            <div className="stat-card"><div className="stat-top"><span>Virtual wallet balance</span></div><div className="stat-value">{usd(cash)}</div></div>
            <div className="stat-card"><div className="stat-top"><span>Total supplied</span></div><div className="stat-value">{usd(supplied)}</div></div>
            <div className="stat-card"><div className="stat-top"><span>Outstanding debt</span></div><div className="stat-value">{usd(borrowed)}</div></div>
            <div className="stat-card primary-stat"><div className="stat-top"><span>Remaining borrow capacity</span></div><div className="stat-value">{usd(totals.borrowCapacity)}</div></div>
          </div>
          <div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>{active === 'Supply' ? 'SUPPLY APY' : 'BORROW APY'}</th><th>YOUR BALANCE</th><th>YOUR POSITION</th><th>ACTION</th></tr></thead><tbody>
            {markets.map(m => { const pos = positionsState.find(x => x.asset === m.asset && x.network === selectedDemoNetwork); const networkBalance = account.networkWallet?.[selectedDemoNetwork]?.[m.asset as DemoAsset] ?? 0; return <tr key={m.asset}><td><div className="asset-name-stack"><AssetLabel symbol={m.asset} /><div className="metric-note">{m.symbol}</div></div></td><td>{selectedDemoNetwork}</td><td>{active === 'Supply' ? <span className="positive-text">{m.supply}</span> : m.borrow}</td><td>{active === 'Supply' ? usd(networkBalance * (demoMarkets.find(x => x.asset === m.asset)?.priceUsd ?? 1)) : usd(selectedDemoRisk.borrowCapacity)}</td><td>{active === 'Supply' ? usd((pos?.supplied ?? 0) + (pos?.accruedSupplyInterest ?? 0)) : usd((pos?.borrowed ?? 0) + (pos?.accruedBorrowInterest ?? 0))}</td><td><button className="sim-submit" onClick={() => { setAsset(m.asset); setActionNetwork(selectedDemoNetwork); setAction(active); setAmount(m.asset === 'USDC' ? '100' : m.asset === 'ETH' ? '0.01' : '0.001'); }}>{active === 'Supply' ? 'Supply' : 'Borrow'} {m.asset}</button></td></tr>; })}
          </tbody></table></div>
          <div className="modal-note"><ShieldCheck size={14}/> All balances and rates on this screen are simulated. No real assets are transferred or borrowed.</div>
        </section>}

{active === 'Repay' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Repay borrowed assets</h3>
      <p>Manage outstanding debt and reduce your borrowing exposure.</p>
    </div>
    <Pill kind="neutral">Paper trading</Pill>
  </div>
  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Total outstanding debt</span></div>
      <div className="stat-value">{usd(borrowed)}</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Available wallet balance</span></div>
      <div className="stat-value">{usd(cash)}</div>
    </div>
  </div>
  <div className="table-scroll">
    <table>
      <thead><tr><th>ASSET</th><th>NETWORK</th><th>OUTSTANDING DEBT</th><th>AVAILABLE BALANCE</th><th>ACTION</th></tr></thead>
      <tbody>
        {positionsState.map(p => {
          const available = account.networkWallet?.[p.network]?.[p.asset as DemoAsset] ?? 0;
          const debt = p.borrowed;
          return <tr key={`${p.network}-${p.asset}`}>
            <td><AssetLabel symbol={p.asset} /></td>
            <td>{p.network}</td>
            <td>{tokenUsd(p.asset, debt + p.accruedBorrowInterest)}</td>
            <td>{available.toLocaleString()} {p.asset}</td>
            <td>
              <button className="sim-submit" disabled={debt <= 0 || available <= 0}
                onClick={() => {
                  setAsset(p.asset);
                  setActionNetwork(p.network);
                  setAction('Repay');
                  setAmount(String(Math.min(debt, available)));
                }}>
                Repay {p.asset}
              </button>
            </td>
          </tr>;
        })}
      </tbody>
    </table>
  </div>
  <div className="modal-note"><ShieldCheck size={14}/> Repayments use your available balance on the asset&apos;s designated network.</div>
</section>}

{active === 'Withdraw' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Withdraw supplied assets</h3>
      <p>Withdraw supplied tokens while monitoring your remaining collateral.</p>
    </div>
    <Pill kind="neutral">Paper trading</Pill>
  </div>
  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Total supplied</span></div>
      <div className="stat-value">{usd(supplied)}</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Outstanding debt</span></div>
      <div className="stat-value">{usd(borrowed)}</div>
    </div>
  </div>
  <div className="table-scroll">
    <table>
      <thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>ACCRUED INTEREST</th><th>ACTION</th></tr></thead>
      <tbody>
        {positionsState.map(p => {
          const available = p.supplied;
          return <tr key={`${p.network}-${p.asset}`}>
            <td><AssetLabel symbol={p.asset} /></td>
            <td>{p.network}</td>
            <td>{available.toLocaleString()} {p.asset}</td>
            <td>{tokenUsd(p.asset, p.accruedSupplyInterest)}</td>
            <td>
              <button className="sim-submit" disabled={available <= 0}
                onClick={() => {
                  setAsset(p.asset);
                  setActionNetwork(p.network);
                  setAction('Withdraw');
                  setAmount(String(available));
                }}>
                Withdraw {p.asset}
              </button>
            </td>
          </tr>;
        })}
      </tbody>
    </table>
  </div>
  <div className="modal-note"><ShieldCheck size={14}/> Withdrawals are checked against your remaining collateral and debt.</div>
</section>}
{active === 'Proof Infrastructure' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Proof Infrastructure</h3>
      <p>On-chain circuit verification supporting Crossflow&apos;s policy and risk checks.</p>
    </div>
    <Pill kind="neutral">X Layer - TapeOut</Pill>
  </div>
  <TapeoutPolicyCard />
</section>}
{active === 'Risk Centre' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Portfolio risk monitor</h3>
      <p>Monitor simulated collateral, debt and account health on {selectedDemoNetwork}.</p>
    </div>
    <Pill kind="neutral">Simulation only</Pill>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Total supplied value</span></div>
      <div className="stat-value">{usd(selectedDemoCollateralUsd)}</div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Outstanding debt</span></div>
      <div className="stat-value">{usd(selectedDemoDebtUsd)}</div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Current LTV</span></div>
      <div className="stat-value">{selectedDemoRisk.ltv.toFixed(2)}%</div>
    </div>

    <div className="stat-card primary-stat">
      <div className="stat-top"><span>Health factor</span></div>
      <div className="stat-value">
        {selectedDemoRisk.healthFactor === null
          ? 'N/A'
          : selectedDemoRisk.healthFactor.toFixed(2)}
      </div>
    </div>
  </div>

 <div className="panel-heading">
  <div>
    <h3>Account health by asset</h3>
    <p>See how each supplied asset contributes to borrowing collateral.</p>
  </div>
</div>

<div className="table-scroll">
  <table>
    <thead>
      <tr>
        <th>ASSET</th>
        <th>SUPPLIED VALUE</th>
        <th>COLLATERAL FACTOR</th>
        <th>COLLATERAL CONTRIBUTION</th>
      </tr>
    </thead>
    <tbody>
      {selectedDemoPositions.map((position) => {
        const market = demoMarkets.find(
          (item) => item.asset === position.asset
        );
        const suppliedValue =
          (position.supplied + position.accruedSupplyInterest) *
          (market?.priceUsd ?? 0);
        const collateralFactor = market?.collateralFactor ?? 0;

        return (
          <tr key={`${position.asset}-${position.network}`}>
            <td><AssetLabel symbol={position.asset} /><span className="asset-network-note">{position.network}</span></td>
            <td>{usd(suppliedValue)}</td>
            <td>{(collateralFactor * 100).toFixed(0)}%</td>
            <td>{usd(suppliedValue * collateralFactor)}</td>
          </tr>
        );
      })}
    </tbody>
  </table>
</div>
  <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>RISK INDICATOR</th>
          <th>CURRENT VALUE</th>
          <th>STATUS</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Loan-to-value</td>
          <td>{selectedDemoRisk.ltv.toFixed(2)}%</td>
          <td><Pill kind="neutral">Monitored</Pill></td>
        </tr>
        <tr>
          <td>Health factor</td>
          <td>
            {selectedDemoRisk.healthFactor === null
              ? 'N/A'
              : selectedDemoRisk.healthFactor.toFixed(2)}
          </td>
          <td>
            <Pill kind={
              selectedDemoRisk.healthFactor === null ? 'neutral' :
              selectedDemoRisk.healthFactor <= 1 ? 'negative' :
              selectedDemoRisk.healthFactor <= 1.2 ? 'neutral' : 'positive'
            }>
              {selectedDemoRisk.healthFactor === null ? 'No debt' :
               selectedDemoRisk.healthFactor <= 1 ? 'Threshold reached' :
               selectedDemoRisk.healthFactor <= 1.2 ? 'Caution' : 'Healthy'}
            </Pill>
          </td>
        </tr>
        <tr>
          <td>Borrowing capacity</td>
          <td>{usd(selectedDemoRisk.borrowCapacity)}</td>
          <td><Pill kind="neutral">Simulation</Pill></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    All risk indicators use illustrative simulation assumptions. They are not live protocol risk measurements or financial advice.
  </div>
</section>}

        {active === 'Transactions' && <section className="panel table-panel"><div className="panel-heading"><div><h3>Simulation ledger</h3><p>Every action is virtual; no on-chain transaction has been sent.</p></div><button className="subtle-button" onClick={() => { reset(); setNotice('Demo account reset to its initial virtual balances.'); }}>Reset demo account</button></div><div className="table-scroll"><table><thead><tr><th>ACTION</th><th>ASSET</th><th>AMOUNT</th><th>NETWORK</th><th>STATUS</th><th>TIME</th></tr></thead><tbody>{account.ledger.filter(entry => entry.action !== 'InterestAccrual').length
  ? account.ledger.filter(entry => entry.action !== 'InterestAccrual').slice().reverse().map(entry => (
  <tr key={entry.id}>
    <td>{entry.action}</td>
    <td><AssetLabel symbol={entry.asset} /></td>
    <td className="amount-cell">
      {entry.action === 'InterestAccrual'
        ? entry.description
        : `${entry.amount} ${entry.asset} - ${usd(entry.usdValue)}`}
    </td>
    <td>
  {entry.action === 'Transfer'
    ? entry.description
        .replace(/^Transferred .* from /, '')
        .replace(' to ', ' -> ')
        .replace(/ \(simulation\)$/, '')
    : entry.network}
</td>
    <td><Pill kind="positive">Simulation</Pill></td>
    <td>{new Date(entry.createdAt).toLocaleString()}</td>
  </tr>
)) : (
  <tr>
    <td colSpan={6}>No simulation ledger entries yet.</td>
  </tr>
)}</tbody></table></div></section>}
{active === 'Interest' && (() => {
  const earned = positionsState.reduce(
    (sum, p) => sum + p.accruedSupplyInterest * (demoMarkets.find(m => m.asset === p.asset)?.priceUsd ?? 0), 0
  );
  const charged = positionsState.reduce(
    (sum, p) => sum + p.accruedBorrowInterest * (demoMarkets.find(m => m.asset === p.asset)?.priceUsd ?? 0), 0
  );

  return <>
    <section className="stat-grid">
      <div className="stat-card">
        <div className="stat-top"><span>Net supply interest</span></div>
        <div className="stat-value positive-text">{usd(earned)}</div>
      </div>
      <div className="stat-card">
        <div className="stat-top"><span>Total interest charged</span></div>
        <div className="stat-value">{usd(charged)}</div>
      </div>
      <div className="stat-card primary-stat">
        <div className="stat-top"><span>Net interest</span></div>
        <div className="stat-value">{usd(earned - charged)}</div>
      </div>
    </section>

    <section className="panel table-panel">
      <div className="panel-heading">
        <div><h3>Interest by asset</h3><p>Accumulated simulated interest</p></div>
        <Pill kind="positive">Paper account</Pill>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>ASSET</th><th>NETWORK</th><th>NET SUPPLY INTEREST</th><th>INTEREST CHARGED</th></tr></thead>
          <tbody>
            {positionsState.map(p => (
              <tr key={`${p.network}-${p.asset}`}>
                <td><AssetLabel symbol={p.asset} /></td>
                <td>{p.network}</td>
                <td className="positive-text">{interestTokenUsd(p.asset, p.accruedSupplyInterest)}</td>
                <td>{interestTokenUsd(p.asset, p.accruedBorrowInterest)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="panel table-panel">
      <div className="panel-heading">
        <div><h3>Interest history</h3><p>Automatic interest accrual records</p></div>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>ASSET</th><th>DETAILS</th><th>TIME</th></tr></thead>
          <tbody>
            {account.ledger.filter(entry => entry.action === 'InterestAccrual').slice().reverse().map((entry, index) => (
              <tr key={`${entry.id}-${index}`}>
                <td><AssetLabel symbol={entry.asset} /></td>
                <td>{entry.description}</td>
                <td>{new Date(entry.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </>;
})()}
        {active === 'Positions' && <section className="panel table-panel"><div className="panel-heading"><div><h3>Open positions</h3><p>Supplied assets and outstanding simulated debt</p></div><Pill kind="positive">Paper account</Pill></div><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>BORROWED</th><th>NET POSITION</th></tr></thead><tbody>{positionsState.map(p => <tr key={`${p.network}-${p.asset}`}><td><AssetLabel symbol={p.asset} /><span className="asset-network-note">{p.name}</span></td><td>{p.network}</td><td>{tokenUsd(p.asset, p.supplied + p.accruedSupplyInterest)}</td><td>{tokenUsd(p.asset, p.borrowed + p.accruedBorrowInterest)}</td><td>{tokenUsd(
  p.asset,
  (p.supplied + p.accruedSupplyInterest) -
  (p.borrowed + p.accruedBorrowInterest)
)}</td></tr>)}</tbody></table></div><div className="table-footer"><span>Total supplied: {usd(supplied)}</span><span>Total borrowed: {usd(borrowed)}</span></div></section>}
        {active === 'Portfolio' && <><section className="stat-grid"><div className="stat-card"><div className="stat-top"><span>Virtual wallet</span></div><div className="stat-value">{fmt(cash)}</div></div><div className="stat-card"><div className="stat-top"><span>Total supplied</span></div><div className="stat-value">{fmt(supplied)}</div></div><div className="stat-card"><div className="stat-top"><span>Total borrowed</span></div><div className="stat-value">{fmt(borrowed)}</div></div><div className="stat-card primary-stat"><div className="stat-top"><span>Net portfolio value</span></div><div className="stat-value">{fmt(total)}</div></div></section><section className="panel table-panel"><div className="panel-heading"><div><h3>Asset allocation</h3><p>Supplied capital by asset in the demo account</p></div></div><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>DEBT</th></tr></thead><tbody>{positionsState.map(p => <tr key={`${p.network}-${p.asset}`}><td><AssetLabel symbol={p.asset} /></td><td>{p.network}</td><td>{tokenUsd(p.asset, p.supplied)}</td><td>{tokenUsd(p.asset, p.borrowed)}</td></tr>)}</tbody></table></div></section></>}
       {active !== 'Transactions' && active !== 'Interest' && active !== 'Repay' && active !== 'Withdraw' && active !== 'Positions' && active !== 'Portfolio' && active !== 'Markets' && active !== 'Supply' && active !== 'Borrow' && active !== 'Cross-chain' && active !== 'Risk Centre' && active !== 'Opportunity Finder' && active !== 'Simulator' && active !== 'AI Copilot' && active !== 'Notifications' && active !== 'Settings' && active !== 'Proof Infrastructure' && <>
        <div className="section-head"><div><h2>Portfolio overview</h2><p>Your assets across supported networks</p></div><button className="subtle-button" onClick={() => setHidden(!hidden)}>{hidden ? <Eye size={15}/> : <EyeOff size={15}/>} {hidden ? 'Show balances' : 'Hide balances'}</button></div>
        <div className="stat-grid">
          <div className="stat-card primary-stat"><div className="stat-top"><span>Total portfolio value</span><span className="stat-icon"><Wallet size={16}/></span></div><div className="stat-value">{fmt(total)}</div><div className="stat-bottom"><Pill kind="positive"><ArrowUpRight size={12}/> 4.82%</Pill><span>vs. last 7 days</span></div><div className="stat-glow"/></div>
          <div className="stat-card"><div className="stat-top"><span>Total supplied</span><span className="stat-icon"><ArrowUpRight size={16}/></span></div><div className="stat-value">{fmt(supplied)}</div><div className="stat-bottom"><span className="metric-note">Across 3 assets</span><span className="mini-indicator green-line"/></div></div>
          <div className="stat-card"><div className="stat-top"><span>Total borrowed</span><span className="stat-icon"><ArrowDownLeft size={16}/></span></div><div className="stat-value">{fmt(borrowed)}</div><div className="stat-bottom"><span className="metric-note">8.1% of supplied</span><span className="mini-indicator amber-line"/></div></div>
          <div className="stat-card"><div className={`stat-value ${netInterest >= 0 ? 'positive-text' : ''}`}>
  {fmt(netInterest)}
</div><div className="stat-bottom"><span className="metric-note">Estimated lifetime</span><Pill kind="positive">+2.4%</Pill></div></div>
        </div>

        <div className="dashboard-grid">
          <section className="panel performance-panel"><div className="panel-heading"><div><h3>Portfolio performance</h3><p>Value over time</p></div><div className="range-tabs">{['24H','7D','1M','3M','1Y','ALL'].map(r => <button key={r} className={range === r ? 'selected' : ''} onClick={() => setRange(r)}>{r}</button>)}</div></div><div className="chart-summary"><strong>{fmt(chartLatestValue)}</strong>{hasPerformanceHistory ? <span className={performanceChange >= 0 ? 'positive-text' : ''}>{performanceChange >= 0 ? <ArrowUpRight size={14}/> : <ArrowDownLeft size={14}/>} {performanceChange >= 0 ? '+' : '-'}{fmt(Math.abs(performanceChange))} ({performancePercent >= 0 ? '+' : ''}{performancePercent.toFixed(2)}%)</span> : <span>Building history — recorded performance will appear here</span>}</div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 5, left: -20, bottom: 0 }}><defs><linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a3e635" stopOpacity={0.22}/><stop offset="95%" stopColor="#a3e635" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#202d3a" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 11 }} dy={10}/><YAxis domain={['dataMin - 0.05','dataMax + 0.05']} axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 10 }} tickFormatter={v => `$${Number(v).toFixed(2)}`}/><Tooltip contentStyle={{ background: '#101a25', border: '1px solid #2a3a4b', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} formatter={(v) => [`$${Number(v).toLocaleString()}`, 'Portfolio']}/><Area type="monotone" dataKey="value" stroke="#a3e635" strokeWidth={2.4} fill="url(#portfolioFill)" activeDot={{ r: 5, fill: '#a3e635', stroke: '#101a25', strokeWidth: 3 }}/></AreaChart></ResponsiveContainer></div><div className="chart-foot"><span><i className="legend-dot"/> Portfolio value</span><span>Demo data - USD</span></div></section>

          <section className="panel intelligence-panel"><div className="panel-heading"><div className="title-with-icon"><span className="ai-icon"><Sparkles size={16}/></span><div><h3>Crossflow intelligence</h3><p>Signals from your portfolio</p></div></div><span className="beta-label">BETA</span></div><div className="insight-card"><div className="insight-top"><span className="insight-type"><i className="insight-dot green-dot"/> OPPORTUNITY</span><span className="insight-time">2 min ago</span></div><h4>Stablecoin yield watch</h4><p>USDC supply rates in this demo market are above the portfolio&apos;s blended supply APY.</p><button onClick={() => setActive('Opportunity Finder')}>Explore opportunity <ArrowUpRight size={13}/></button></div><div className="insight-card risk-insight"><div className="insight-top"><span className="insight-type"><i className="insight-dot amber-dot"/> RISK MONITOR</span><span className="insight-time">Updated now</span></div><h4>Borrow position monitored</h4><p>Your illustrative ETH-backed borrow position is within its configured demo threshold.</p><button onClick={() => setActive('Risk Centre')}>View risk centre <ArrowUpRight size={13}/></button></div><div className="ai-footer"><span><Sparkles size={14}/> AI-assisted insights</span><button onClick={() => setActive('AI Copilot')}>Open Copilot <ArrowUpRight size={13}/></button></div></section>
        </div>

        <div className="section-head lower-head"><div><h2>My positions</h2><p>Track your supplied and borrowed assets</p></div><button className="text-link" onClick={() => setActive('Positions')}>View all positions <ArrowUpRight size={14}/></button></div>
        <section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>BORROWED</th><th>SUPPLY APY</th><th>POSITION</th><th/></tr></thead><tbody>{positionsState.map(p => <tr key={`${p.network}-${p.asset}`}><td><div className="asset-cell"><Coin symbol={p.asset} tone={p.color}/><div><strong>{p.asset}</strong><small>{p.name}</small></div></div></td><td><Pill>{p.network}</Pill></td><td className="amount-cell">{fmt(p.supplied)}</td><td className="amount-cell">{p.borrowed ? fmt(p.borrowed) : '0'}</td><td className="positive-text">{p.apy}</td><td><Pill kind="positive">Active</Pill></td><td><button className="icon-button row-more" onClick={() => setNotice(`${p.asset} position details are part of the next build step.`)} aria-label={`More about ${p.asset}`}><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing 3 of 3 positions</span><button onClick={() => setActive('Positions')}>Manage positions <ArrowUpRight size={13}/></button></div></section>

        <div className="section-head lower-head"><div><h2>Markets overview</h2><p>Explore lending markets across networks</p></div><button className="text-link" onClick={() => setActive('Markets')}>Explore all markets <ArrowUpRight size={14}/></button></div>
        <section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLY APY</th><th>BORROW APY</th><th>AVAILABLE LIQUIDITY</th><th/></tr></thead><tbody>{markets.map(m => <tr key={m.asset}><td><div className="asset-cell"><Coin symbol={m.icon} tone={m.tone}/><div><strong>{m.asset}</strong><small>{m.symbol}</small></div></div></td><td><Pill>{m.network}</Pill></td><td className="positive-text">{m.supply}</td><td>{m.borrow}</td><td className="amount-cell">{m.liquidity}</td><td><button className="table-action" onClick={() => setNotice(`${m.asset} market details will be available in the Markets section.`)}>View market <ArrowUpRight size={13}/></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Illustrative market rates - Not live data</span><span className="updated-label"><span className="status-dot"/> Demo environment</span></div></section>

        </>}
        <footer className="page-footer"><span>Crossflow - Paper trading simulation - Virtual wallet: {fmt(cash)} - {hydrated ? account.transactions.length + ' ledger entries - Saved in this browser' : 'Loading demo account...'}</span><span><span className="status-dot"/> Demo environment <i/> X Layer integration pending</span></footer>
      </div>
    </section>

    {action && <div className="modal-backdrop" onClick={() => setAction(null)}><div className="wallet-modal" onClick={e => e.stopPropagation()}><button className="modal-close icon-button" onClick={() => setAction(null)}><X size={18}/></button><div className="modal-mark"><Activity size={22}/></div><h2>{action} assets</h2><p>Paper trading simulation. This changes virtual balances only; no wallet or blockchain transaction is involved.</p><label className="sim-label">Asset</label><select className="sim-input" value={asset} onChange={e => setAsset(e.target.value)}>{['USDC','ETH','WBTC'].map(a => <option key={a}>{a}</option>)}</select>{action === 'Transfer' && <>
  <label className="sim-label">Source network</label>
  <select className="sim-input" value={sourceNetwork} onChange={e => {
    const nextSource = e.target.value;
    setSourceNetwork(nextSource);
    if (nextSource === destinationNetwork) {
      setDestinationNetwork(
        ['X Layer', 'Ethereum', 'Arbitrum'].find(n => n !== nextSource) ?? 'X Layer'
      );
    }
  }}>
    {['X Layer', 'Ethereum', 'Arbitrum'].map(n => <option key={n}>{n}</option>)}
  </select>

  <label className="sim-label">Destination network</label>
  <select className="sim-input" value={destinationNetwork} onChange={e => setDestinationNetwork(e.target.value)}>
    {['X Layer', 'Ethereum', 'Arbitrum'].filter(n => n !== sourceNetwork).map(n => <option key={n}>{n}</option>)}
  </select>
</>}{action !== 'Transfer' && <>
  <label className="sim-label">Network</label>
  <select className="sim-input" value={actionNetwork} onChange={e => setActionNetwork(e.target.value)}>
    {aaveNetworkOptions.map(item => (
      <option key={item.id} value={demoNetworkNames[item.id]}>{item.name}</option>
    ))}
  </select>
</>}<label className="sim-label">Amount ({asset})</label><input className="sim-input" type="number" min="0.00000001" step="any" value={amount} onChange={e => setAmount(e.target.value)}/><div className="sim-balance">
  {action === 'Supply' && <>
    Available on {actionNetwork}: {actionNetworkBalance} {asset}
  </>}
  {action === 'Borrow' && <>
    Borrow capacity: {usd(actionRisk.borrowCapacity)}
  </>}
  {action === 'Repay' && <>
    Available to repay: {Math.min(
      actionPosition?.borrowed ?? 0,
      actionNetworkBalance
    )} {asset}
  </>}
  {action === 'Withdraw' && <>
    Supplied: {actionPosition?.supplied ?? 0} {asset}
  </>}
  {action === 'Transfer' && <>
    Available on {sourceNetwork}: {account.networkWallet?.[sourceNetwork]?.[asset as DemoAsset] ?? 0} {asset}
  </>}
  <button type="button" onClick={() => setAmount(String(
    action === 'Supply'
      ? actionNetworkBalance
      : action === 'Borrow'
        ? actionRisk.borrowCapacity / (selectedActionMarket?.priceUsd ?? 1)
        : action === 'Repay'
          ? Math.min(
              actionPosition?.borrowed ?? 0,
              actionNetworkBalance
            )
          : action === 'Withdraw'
            ? actionPosition?.supplied ?? 0
            : account.networkWallet?.[sourceNetwork]?.[asset as DemoAsset] ?? 0
  ))} style={{marginLeft:8,background:'transparent',border:'1px solid #536d34',borderRadius:4,padding:'3px 8px',color:'#a3e635'}}>Max</button>
  <div style={{marginTop:8}}>Estimated value: {usd((Number(amount) || 0) * (demoMarkets.find(m => m.asset === asset)?.priceUsd ?? 0))}</div>
  Supplied: {actionPosition?.supplied ?? 0} {asset}
  · Debt: {actionPosition?.borrowed ?? 0} {asset}
</div><button className="sim-submit" onClick={executeAction}>Confirm {action.toLowerCase()}</button><div className="modal-note"><ShieldCheck size={14}/> Demo ledger only - no real funds at risk</div></div></div>}


    {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
  </main>;
}
