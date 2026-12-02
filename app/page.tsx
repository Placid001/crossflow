'use client';

import { useEffect, useMemo, useState } from 'react';
import XLayerWallet from './components/XLayerWallet';
import { useWallet } from './components/WalletProvider';
import {
  Activity, TrendingUp, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, ChevronDown,
  Compass, ExternalLink, Eye, EyeOff, Gauge, LayoutDashboard,
  LifeBuoy, Menu, MoreHorizontal, Search, Settings, ShieldCheck, Sparkles,
  Wallet, X, Zap, Layers3, History, CandlestickChart, BrainCircuit
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { demoMarkets, type DemoAction, type DemoAsset } from '../lib/demo/engine';
import { useDemoAccount } from '../lib/demo/use-demo-account';
import TapeoutPolicyCard from './components/TapeoutPolicyCard';

type NavItem = { label: string; icon: React.ElementType; section: string };
const nav: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard, section: 'Workspace' },
  { label: 'Portfolio', icon: Wallet, section: 'Workspace' },
  { label: 'Markets', icon: CandlestickChart, section: 'Lending' },
  { label: 'Supply', icon: ArrowUpRight, section: 'Lending' },
  { label: 'Borrow', icon: ArrowDownLeft, section: 'Lending' },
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
    icon: market.asset === 'USDC' ? '＄' : market.asset === 'ETH' ? '◆' : '₿',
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

function Coin({ symbol, tone }: { symbol: string; tone: string }) { return <span className={`coin ${tone}`}>{symbol}</span>; }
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
export default function Home() {
  const { address, network } = useWallet();
  const aaveNetworkByChainId: Record<number, string> = {
    1: 'ethereum',
    10: 'optimism',
    56: 'bnb',
    137: 'polygon',
    196: 'xlayer',
    42161: 'arbitrum',
    43114: 'avalanche',
    8453: 'base',
    534352: 'scroll',
  };
  const aaveNetwork = network?.id ? aaveNetworkByChainId[network.id] : undefined;
  const [active, setActiveState] = useState('Overview');
  const setActive = (section: string) => {
    setActiveState(section);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (section === 'Overview') params.delete('section');
      else params.set('section', section.toLowerCase().replace(/\s+/g, '-'));
      const query = params.toString();
      window.history.pushState(null, '', query ? window.location.pathname + '?' + query : window.location.pathname);
    }
  };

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

      if (!address || !aaveNetwork) {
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
  }, [address, aaveNetwork]);
  const [simSupply, setSimSupply] = useState('0');
const [simBorrow, setSimBorrow] = useState('0');
const [copilotQuestion, setCopilotQuestion] = useState('');
const [copilotAnswer, setCopilotAnswer] = useState('');
const askCopilot = () => {
  const question = copilotQuestion.trim();

  if (!question) {
    setCopilotAnswer('Please enter a question first.');
    return;
  }

  const ltv = totals.ltv;
  const capacity = totals.borrowCapacity;

  const q = question.toLowerCase();

  if (q.includes('ltv') || q.includes('loan-to-value') || q.includes('health')) {
    setCopilotAnswer(
      `Your current demo LTV is ${ltv.toFixed(2)}%. Your supplied balance is ${usd(supplied)} and your outstanding debt is ${usd(borrowed)}. Your remaining simulated borrowing capacity is ${usd(totals.borrowCapacity)} and is calculated using asset-specific collateral factors.`
    );
  } else if (q.includes('borrow') || q.includes('capacity')) {
    setCopilotAnswer(
      `Your estimated remaining demo borrowing capacity is ${usd(capacity)}. This uses asset-specific collateral factors and your current outstanding debt.`
    );
  } else if (q.includes('supply') || q.includes('collateral')) {
    setCopilotAnswer(
      `You currently have ${usd(supplied)} supplied across your demo positions. Additional hypothetical collateral may increase your borrowing capacity under the simplified demo rules.`
    );
  } else if (q.includes('debt') || q.includes('owe')) {
    setCopilotAnswer(
      `Your current outstanding demo debt is ${usd(borrowed)}. This is a paper-trading balance, not a real blockchain loan.`
    );
  } else if (q.includes('portfolio') || q.includes('balance') || q.includes('summary')) {
    setCopilotAnswer(
      `Your demo portfolio summary: virtual wallet ${usd(cash)}, supplied assets ${usd(supplied)}, outstanding debt ${usd(borrowed)}, and net portfolio value ${usd(total)}.`
    );
  } else {
    setCopilotAnswer(
      `I can currently explain your demo portfolio, supplied collateral, outstanding debt, LTV and remaining borrowing capacity. Try asking about one of those topics.`
    );
  }
};
  const [range, setRange] = useState('7D');
  const [hidden, setHidden] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState('');
  const { account, totals, hydrated, execute, reset } = useDemoAccount();
  const cash = totals.walletUsd;
  const positionsState = account.positions;
  const [action, setAction] = useState<DemoAction|null>(null);
  const [destinationNetwork, setDestinationNetwork] = useState('Ethereum');
  const [sourceNetwork, setSourceNetwork] = useState('X Layer');
  const [asset, setAsset] = useState('USDC');
  const [amount, setAmount] = useState('100');

  const groups = useMemo(() => [...new Set(nav.map(n => n.section))], []);
  const money = (v: string) => hidden ? '••••••' : v;
  const supplied = totals.supplied;
  const borrowed = totals.borrowed;
  const total = totals.netWorth;
  const chartData = [
  { day: 'Now', value: total },
];
  const netInterest = positionsState.reduce((sum, p) => {
  const price = demoMarkets.find(m => m.asset === p.asset)?.priceUsd ?? 0;
  return sum + (p.accruedSupplyInterest - p.accruedBorrowInterest) * price;
}, 0);
  const fmt = (n: number) => hidden ? '••••••' : usd(n);

const executeAction = async () => {
  const actionInput = {
    action: action as DemoAction,
    asset: asset as DemoAsset,
    amount: Number(amount),
    sourceNetwork,
    destinationNetwork,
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
      const capacityCents = Math.round(totals.borrowCapacity * 100);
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
      <div className="brand"><div className="brand-mark"><ArrowLeftRight size={19}/></div><span>crossflow</span><button className="icon-button close-mobile" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">C</div><div><strong>Personal workspace</strong><small>Paper trading account</small></div><ChevronDown size={15}/></div>
      <nav className="side-nav">
        {groups.map(group => <div className="nav-group" key={group}><div className="nav-label">{group}</div>{nav.filter(n => n.section === group).map(item => { const Icon = item.icon; return <button key={item.label} onClick={() => { setActive(item.label); setMobileNav(false); }} className={`nav-link ${active === item.label ? 'active' : ''}`}><Icon size={17}/><span>{item.label}</span>{item.label === 'AI Copilot' && <span className="nav-new">NEW</span>}</button>; })}</div>)}
      </nav>
      <div className="sidebar-bottom"><div className="network-status"><span className="status-dot"/><div><strong>Networks operational</strong><small>3 networks monitored</small></div></div><button className="nav-link muted" onClick={() => setNotice('Help centre is coming soon.')}><LifeBuoy size={17}/>Help & support</button><div className="sidebar-footer">© 2026 Crossflow <span>v0.1.0</span></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}

    <section className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{active}</strong></div></div><div className="topbar-actions"><button className="search-trigger" onClick={() => setNotice('Search is coming soon.')}><Search size={16}/><span>Search anything</span><kbd>⌘ K</kbd></button><XLayerWallet /><button className="icon-button notification-button" onClick={() => setActive('Notifications')} aria-label="Notifications"><Bell size={18}/><i/></button></div></header>

      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> YOUR FINANCIAL COMMAND CENTRE</div><h1>Good morning<span className="green-period">.</span></h1><p>Here’s what’s happening across your cross-chain portfolio.</p></div><div className="heading-date">Saturday, November 29, 2026</div></div>

        <div className="demo-banner"><span className="demo-icon"><Activity size={15}/></span><span><strong>Paper Trading Mode</strong> — virtual balances and illustrative market rates. No real funds or blockchain transactions.</span><button onClick={() => setNotice('Live wallet and market data will appear after integrations are connected.')}>Learn more <ExternalLink size={12}/></button></div>
{active === 'Cross-chain' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Cross-chain transfer tracker</h3>
      <p>Track simulated asset movements between supported networks.</p>
    </div>
    <Pill kind="neutral">Simulation only</Pill>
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
              <td>{tx.asset}</td>
              <td>
                {tx.description
                  .replace(/^Transferred .* from /, '')
                  .replace(' to ', ' → ')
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
                <strong>{market.asset}</strong>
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
{active === 'Simulator' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Borrowing scenario simulator</h3>
      <p>Explore how hypothetical supply and borrowing affect your account.</p>
    </div>
    <Pill kind="neutral">Simulation only</Pill>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Current supplied</span></div>
      <div className="stat-value">{usd(supplied)}</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Current borrowed</span></div>
      <div className="stat-value">{usd(borrowed)}</div>
    </div>
  </div>

  <div className="form-grid">
    <label>
      Additional hypothetical USDC supply (USD)
      <input
        type="number"
        min="0"
        value={simSupply}
        onChange={e => setSimSupply(e.target.value)}
        placeholder="e.g. 1000"
      />
    </label>

    <label>
      Additional hypothetical USDC borrowing (USD)
      <input
        type="number"
        min="0"
        value={simBorrow}
        onChange={e => setSimBorrow(e.target.value)}
        placeholder="e.g. 500"
      />
    </label>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Projected supplied</span></div>
      <div className="stat-value">{usd(supplied + Math.max(0, Number(simSupply) || 0))}</div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Projected debt</span></div>
      <div className="stat-value">{usd(borrowed + Math.max(0, Number(simBorrow) || 0))}</div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Projected LTV</span></div>
      <div className="stat-value">
        {supplied + Math.max(0, Number(simSupply) || 0) > 0
          ? ((borrowed + Math.max(0, Number(simBorrow) || 0)) /
            (supplied + Math.max(0, Number(simSupply) || 0)) * 100).toFixed(2)
          : '0.00'}%
      </div>
    </div>

    <div className="stat-card primary-stat">
      <div className="stat-top"><span>Remaining borrowing capacity</span></div>
      <div className="stat-value">
        {usd(Math.max(0,
  totals.collateralUsd +
  Math.max(0, Number(simSupply) || 0) * 0.9 -
  borrowed -
  Math.max(0, Number(simBorrow) || 0)
))}
      </div>
    </div>
  </div>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    Scenario calculations assume additional supply and borrowing are in USDC, using an illustrative 90% collateral factor. Changing these values does not modify your demo account or send blockchain transactions. Changing these values does not modify your demo account or send blockchain transactions.
  </div>

  <div className="table-footer">
    <button className="subtle-button" onClick={() => {
      setSimSupply('0');
      setSimBorrow('0');
    }}>
      Reset scenario
    </button>
  </div>
</section>}
{active === 'AI Copilot' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Crossflow AI Copilot</h3>
      <p>Ask questions about your portfolio and demo borrowing position.</p>
    </div>
    <Pill kind="neutral">Local assistant</Pill>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Supplied</span></div>
      <div className="stat-value">{usd(supplied)}</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Outstanding debt</span></div>
      <div className="stat-value">{usd(borrowed)}</div>
    </div>
    <div className="stat-card">
      <div className="stat-top"><span>Current LTV</span></div>
     <div className="stat-value">{totals.ltv.toFixed(2)}%</div>
    </div>
  </div>

  <div className="modal-note">
    <Sparkles size={15}/>
    Ask about your demo balances, collateral, debt, LTV or borrowing capacity.
  </div>

  <div className="form-grid">
    <label>
      Your question
      <input
        type="text"
        value={copilotQuestion}
        onChange={e => setCopilotQuestion(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') askCopilot();
        }}
        placeholder="e.g. What is my remaining borrowing capacity?"
      />
    </label>
  </div>

  <button className="sim-submit" onClick={askCopilot}>
    <Sparkles size={15}/> Ask Copilot
  </button>

  {copilotAnswer && <div className="insight-card" style={{ marginTop: 20 }}>
    <div className="insight-top">
      <span className="insight-type">
        <i className="insight-dot green-dot"/> COPILOT RESPONSE
      </span>
      <span className="insight-time">Based on demo account data</span>
    </div>
    <p>{copilotAnswer}</p>
  </div>}

  <div className="table-footer">
    <span>Suggested questions:</span>
    <button onClick={() => setCopilotQuestion('What is my current LTV?')}>My LTV</button>
    <button onClick={() => setCopilotQuestion('What is my borrowing capacity?')}>Borrowing capacity</button>
    <button onClick={() => setCopilotQuestion('Summarize my portfolio')}>Portfolio summary</button>
  </div>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    This is a local rule-based prototype, not a connected AI model. It does not access live markets or execute financial actions.
  </div>
</section>}
{active === 'Notifications' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Account notifications</h3>
      <p>Updates generated from your Crossflow paper-trading activity.</p>
    </div>
    <Pill kind="neutral">Demo notifications</Pill>
  </div>

  <div className="insight-card risk-insight">
    <div className="insight-top">
      <span className="insight-type">
        <i className="insight-dot amber-dot"/> RISK MONITOR
      </span>
      <span className="insight-time">Current account</span>
    </div>
    <h4>Borrowing position update</h4>
    <p>
      Your current demo debt is {usd(borrowed)} against supplied assets of {usd(supplied)}.
      Your borrowing capacity is calculated using the illustrative collateral factor of each supplied asset, adjusted for outstanding debt.
    </p>
    <button onClick={() => setActive('Risk Centre')}>
      View Risk Centre <ArrowUpRight size={13}/>
    </button>
  </div>

  <div className="panel-heading" style={{ marginTop: 24 }}>
    <div>
      <h3>Recent activity</h3>
      <p>Your latest simulated account transactions.</p>
    </div>
  </div>

  <div className="table-scroll">
    <table>
      <thead>
        <tr>
          <th>ACTIVITY</th>
          <th>ASSET</th>
          <th>AMOUNT</th>
          <th>NETWORK</th>
          <th>TIME</th>
        </tr>
      </thead>
      <tbody>
        {account.transactions.length > 0
          ? account.transactions.slice(0, 10).map(tx => (
            <tr key={tx.id}>
              <td>{tx.action}</td>
              <td>{tx.asset}</td>
              <td>{tx.amount} {tx.asset} · {usd(tx.usdValue)}</td>
              <td>{tx.network}</td>
              <td>{new Date(tx.createdAt).toLocaleString()}</td>
            </tr>
          ))
          : <tr>
              <td colSpan={5}>No account activity yet. Your simulated transactions will appear here.</td>
            </tr>
        }
      </tbody>
    </table>
  </div>

  <div className="modal-note">
    <ShieldCheck size={14}/>
    Notifications are generated from local demo account data. They are not live blockchain alerts.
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
      <h3>Aave V3 · Arbitrum One</h3>
      <p>Live reserve data retrieved from Aave V3 on Arbitrum</p>
    </div>
    <Pill kind="neutral">{aaveLoading ? 'Updating…' : 'Live on-chain data'}</Pill>
  </div>

  <div className="metric-note" style={{ marginBottom: '16px' }}>
    {!address ? (
      <span>Connect your wallet to view your Aave account. Market data is publicly available.</span>
    ) : network?.id !== 42161 ? (
      <span>Wallet connected on {network?.name ?? 'an unsupported network'}. Switch to Arbitrum One to access Aave positions.</span>
    ) : (
      <span>Wallet connected on Arbitrum One: {address.slice(0, 6)}...{address.slice(-4)}</span>
    )}
  </div>

  {address && network?.id === 42161 && (
    <div style={{ marginBottom: 24 }}>
      {aaveAccountLoading ? (
        <p className="metric-note">Loading your live Aave account…</p>
      ) : aaveAccountError ? (
        <p className="metric-note">{aaveAccountError}</p>
      ) : aaveAccount ? (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total collateral</span></div>
              <div className="stat-value">${Number(aaveAccount.account.totalCollateralUsd).toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Total debt</span></div>
              <div className="stat-value">${Number(aaveAccount.account.totalDebtUsd).toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Available borrowing</span></div>
              <div className="stat-value">${Number(aaveAccount.account.availableBorrowsUsd).toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            </div>
            <div className="stat-card primary-stat">
              <div className="stat-top"><span>Health factor</span></div>
              <div className="stat-value">{aaveAccount.account.healthFactor === null ? '—' : Number(aaveAccount.account.healthFactor).toFixed(2)}</div>
            </div>
          </div>
          <p className="metric-note" style={{ marginTop: 10 }}>Live Aave account data · Read-only · Updated {new Date(aaveAccount.asOf).toLocaleTimeString()}</p>
        </>
      ) : null}
    </div>
  )}
  {aaveError && <p className="metric-note">{aaveError}</p>}

  {!aaveError && aaveMarkets.length === 0 && (
    <p className="metric-note">Loading Aave market data…</p>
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
                  {m.symbol === 'USDC.e' ? 'Bridged USDC' : 'Arbitrum One'}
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
                  {' · '}
                  Borrow: {m.borrowEligibleByConfiguration ? 'Enabled' : 'Unavailable'}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>}

  <div className="table-footer">
    <span>*Underlying token balance held by the reserve aToken; not a guaranteed maximum withdrawal or borrowing amount.</span>
    <span>Rates shown as APR, not APY · Read-only market data</span>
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
            {markets.map(m => { const pos = positionsState.find(x => x.asset === m.asset); return <tr key={m.asset}><td><strong>{m.asset}</strong><div className="metric-note">{m.symbol}</div></td><td>{m.network}</td><td>{active === 'Supply' ? <span className="positive-text">{m.supply}</span> : m.borrow}</td><td>{active === 'Supply' ? usd(cash) : usd(totals.borrowCapacity)}</td><td>{active === 'Supply' ? usd((pos?.supplied ?? 0) + (pos?.accruedSupplyInterest ?? 0)) : usd((pos?.borrowed ?? 0) + (pos?.accruedBorrowInterest ?? 0))}</td><td><button className="sim-submit" onClick={() => { setAsset(m.asset); setAction(active); setAmount(m.asset === 'USDC' ? '100' : m.asset === 'ETH' ? '0.01' : '0.001'); }}>{active === 'Supply' ? 'Supply' : 'Borrow'} {m.asset}</button></td></tr>; })}
          </tbody></table></div>
          <div className="modal-note"><ShieldCheck size={14}/> All balances and rates on this screen are simulated. No real assets are transferred or borrowed.</div>
        </section>}

{active === 'Proof Infrastructure' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Proof Infrastructure</h3>
      <p>On-chain circuit verification supporting Crossflow&apos;s policy and risk checks.</p>
    </div>
    <Pill kind="neutral">X Layer · TapeOut</Pill>
  </div>
  <TapeoutPolicyCard />
</section>}
{active === 'Risk Centre' && <section className="panel table-panel">
  <div className="panel-heading">
    <div>
      <h3>Portfolio risk monitor</h3>
      <p>Monitor your collateral, borrowing exposure and account health.</p>
    </div>
    <Pill kind="neutral">Simulation only</Pill>
  </div>

  <div className="stat-grid">
    <div className="stat-card">
      <div className="stat-top"><span>Total supplied value</span></div>
      <div className="stat-value">{usd(supplied)}</div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Outstanding debt</span></div>
      <div className="stat-value">{usd(borrowed)}</div>
    </div>

    <div className="stat-card">
      <div className="stat-top"><span>Current LTV</span></div>
      <div className="stat-value">{totals.ltv.toFixed(2)}%</div>
    </div>

    <div className="stat-card primary-stat">
      <div className="stat-top"><span>Health factor</span></div>
      <div className="stat-value">
        {totals.healthFactor === null
          ? '—'
          : totals.healthFactor.toFixed(2)}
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
      {positionsState.map((position) => {
        const market = demoMarkets.find(
          (item) => item.asset === position.asset
        );
        const suppliedValue =
          (position.supplied + position.accruedSupplyInterest) *
          (market?.priceUsd ?? 0);
        const collateralFactor = market?.collateralFactor ?? 0;

        return (
          <tr key={`${position.asset}-${position.network}`}>
            <td>{position.asset} · {position.network}</td>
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
          <td>{totals.ltv.toFixed(2)}%</td>
          <td><Pill kind="neutral">Monitored</Pill></td>
        </tr>
        <tr>
          <td>Health factor</td>
          <td>
            {totals.healthFactor === null
              ? '—'
              : totals.healthFactor.toFixed(2)}
          </td>
          <td>
            <Pill kind={
              totals.healthFactor === null ? 'neutral' :
              totals.healthFactor <= 1 ? 'negative' :
              totals.healthFactor <= 1.2 ? 'neutral' : 'positive'
            }>
              {totals.healthFactor === null ? 'No debt' :
               totals.healthFactor <= 1 ? 'Threshold reached' :
               totals.healthFactor <= 1.2 ? 'Caution' : 'Healthy'}
            </Pill>
          </td>
        </tr>
        <tr>
          <td>Borrowing capacity</td>
          <td>{usd(totals.borrowCapacity)}</td>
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
    <td>{entry.asset}</td>
    <td className="amount-cell">
      {entry.action === 'InterestAccrual'
        ? entry.description
        : `${entry.amount} ${entry.asset} · ${usd(entry.usdValue)}`}
    </td>
    <td>
  {entry.action === 'Transfer'
    ? entry.description
        .replace(/^Transferred .* from /, '')
        .replace(' to ', ' → ')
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
              <tr key={p.asset}>
                <td>{p.asset}</td>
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
            {account.ledger.filter(entry => entry.action === 'InterestAccrual').slice().reverse().map(entry => (
              <tr key={entry.id}>
                <td>{entry.asset}</td>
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
        {active === 'Positions' && <section className="panel table-panel"><div className="panel-heading"><div><h3>Open positions</h3><p>Supplied assets and outstanding simulated debt</p></div><Pill kind="positive">Paper account</Pill></div><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>BORROWED</th><th>NET POSITION</th></tr></thead><tbody>{positionsState.map(p => <tr key={p.asset}><td>{p.asset} · {p.name}</td><td>{p.network}</td><td>{tokenUsd(p.asset, p.supplied + p.accruedSupplyInterest)}</td><td>{tokenUsd(p.asset, p.borrowed + p.accruedBorrowInterest)}</td><td>{tokenUsd(
  p.asset,
  (p.supplied + p.accruedSupplyInterest) -
  (p.borrowed + p.accruedBorrowInterest)
)}</td></tr>)}</tbody></table></div><div className="table-footer"><span>Total supplied: {usd(supplied)}</span><span>Total borrowed: {usd(borrowed)}</span></div></section>}
        {active === 'Portfolio' && <><section className="stat-grid"><div className="stat-card"><div className="stat-top"><span>Virtual wallet</span></div><div className="stat-value">{fmt(cash)}</div></div><div className="stat-card"><div className="stat-top"><span>Total supplied</span></div><div className="stat-value">{fmt(supplied)}</div></div><div className="stat-card"><div className="stat-top"><span>Total borrowed</span></div><div className="stat-value">{fmt(borrowed)}</div></div><div className="stat-card primary-stat"><div className="stat-top"><span>Net portfolio value</span></div><div className="stat-value">{fmt(total)}</div></div></section><section className="panel table-panel"><div className="panel-heading"><div><h3>Asset allocation</h3><p>Supplied capital by asset in the demo account</p></div></div><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>DEBT</th></tr></thead><tbody>{positionsState.map(p => <tr key={p.asset}><td>{p.asset}</td><td>{p.network}</td><td>{tokenUsd(p.asset, p.supplied)}</td><td>{tokenUsd(p.asset, p.borrowed)}</td></tr>)}</tbody></table></div></section></>}
       {active !== 'Transactions'&& active !== 'Interest' && active !== 'Positions' && active !== 'Portfolio' && active !== 'Markets' && active !== 'Supply' && active !== 'Borrow' && active !== 'Cross-chain' && active !== 'Risk Centre' && active !== 'Opportunity Finder' && active !== 'Simulator' && active !== 'AI Copilot' && active !== 'Notifications' && active !== 'Settings' && active !== 'Proof Infrastructure' && <>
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
          <section className="panel performance-panel"><div className="panel-heading"><div><h3>Portfolio performance</h3><p>Value over time</p></div><div className="range-tabs">{['24H','7D','1M','3M','1Y','ALL'].map(r => <button key={r} className={range === r ? 'selected' : ''} onClick={() => setRange(r)}>{r}</button>)}</div></div><div className="chart-summary"><strong>{money('$24,830.50')}</strong><span className="positive-text"><ArrowUpRight size={14}/> +$1,142.30 (4.82%)</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 5, left: -20, bottom: 0 }}><defs><linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a3e635" stopOpacity={0.22}/><stop offset="95%" stopColor="#a3e635" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#202d3a" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 11 }} dy={10}/><YAxis domain={['dataMin - 1000','dataMax + 1000']} axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 10 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`}/><Tooltip contentStyle={{ background: '#101a25', border: '1px solid #2a3a4b', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} formatter={(v) => [`$${Number(v).toLocaleString()}`, 'Portfolio']}/><Area type="monotone" dataKey="value" stroke="#a3e635" strokeWidth={2.4} fill="url(#portfolioFill)" activeDot={{ r: 5, fill: '#a3e635', stroke: '#101a25', strokeWidth: 3 }}/></AreaChart></ResponsiveContainer></div><div className="chart-foot"><span><i className="legend-dot"/> Portfolio value</span><span>Demo data · USD</span></div></section>

          <section className="panel intelligence-panel"><div className="panel-heading"><div className="title-with-icon"><span className="ai-icon"><Sparkles size={16}/></span><div><h3>Crossflow intelligence</h3><p>Signals from your portfolio</p></div></div><span className="beta-label">BETA</span></div><div className="insight-card"><div className="insight-top"><span className="insight-type"><i className="insight-dot green-dot"/> OPPORTUNITY</span><span className="insight-time">2 min ago</span></div><h4>Stablecoin yield watch</h4><p>USDC supply rates in this demo market are above the portfolio’s blended supply APY.</p><button onClick={() => setActive('Opportunity Finder')}>Explore opportunity <ArrowUpRight size={13}/></button></div><div className="insight-card risk-insight"><div className="insight-top"><span className="insight-type"><i className="insight-dot amber-dot"/> RISK MONITOR</span><span className="insight-time">Updated now</span></div><h4>Borrow position monitored</h4><p>Your illustrative ETH-backed borrow position is within its configured demo threshold.</p><button onClick={() => setActive('Risk Centre')}>View risk centre <ArrowUpRight size={13}/></button></div><div className="ai-footer"><span><Sparkles size={14}/> AI-assisted insights</span><button onClick={() => setActive('AI Copilot')}>Open Copilot <ArrowUpRight size={13}/></button></div></section>
        </div>

        <div className="section-head lower-head"><div><h2>My positions</h2><p>Track your supplied and borrowed assets</p></div><button className="text-link" onClick={() => setActive('Positions')}>View all positions <ArrowUpRight size={14}/></button></div>
        <section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLIED</th><th>BORROWED</th><th>SUPPLY APY</th><th>POSITION</th><th/></tr></thead><tbody>{positionsState.map(p => <tr key={p.asset}><td><div className="asset-cell"><Coin symbol={p.asset === 'USDC' ? '$' : p.asset === 'ETH' ? '◆' : '₿'} tone={p.color}/><div><strong>{p.asset}</strong><small>{p.name}</small></div></div></td><td><Pill>{p.network}</Pill></td><td className="amount-cell">{fmt(p.supplied)}</td><td className="amount-cell">{p.borrowed ? fmt(p.borrowed) : '—'}</td><td className="positive-text">{p.apy}</td><td><Pill kind="positive">Active</Pill></td><td><button className="icon-button row-more" onClick={() => setNotice(`${p.asset} position details are part of the next build step.`)} aria-label={`More about ${p.asset}`}><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing 3 of 3 positions</span><button onClick={() => setActive('Positions')}>Manage positions <ArrowUpRight size={13}/></button></div></section>

        <div className="section-head lower-head"><div><h2>Markets overview</h2><p>Explore lending markets across networks</p></div><button className="text-link" onClick={() => setActive('Markets')}>Explore all markets <ArrowUpRight size={14}/></button></div>
        <section className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>ASSET</th><th>NETWORK</th><th>SUPPLY APY</th><th>BORROW APY</th><th>AVAILABLE LIQUIDITY</th><th/></tr></thead><tbody>{markets.map(m => <tr key={m.asset}><td><div className="asset-cell"><Coin symbol={m.icon} tone={m.tone}/><div><strong>{m.asset}</strong><small>{m.symbol}</small></div></div></td><td><Pill>{m.network}</Pill></td><td className="positive-text">{m.supply}</td><td>{m.borrow}</td><td className="amount-cell">{m.liquidity}</td><td><button className="table-action" onClick={() => setNotice(`${m.asset} market details will be available in the Markets section.`)}>View market <ArrowUpRight size={13}/></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Illustrative market rates · Not live data</span><span className="updated-label"><span className="status-dot"/> Demo environment</span></div></section>

        <div className="quick-actions"><div><h3>What would you like to do?</h3><p>Move through your cross-chain finances.</p></div><div className="quick-buttons"><button onClick={() => {setAction('Supply');setAmount(asset === 'USDC' ? '100' : asset === 'ETH' ? '0.01' : '0.001');}}><ArrowUpRight size={16}/>Supply assets</button><button onClick={() => {setAction('Borrow');}}><ArrowDownLeft size={16}/>Borrow</button><button onClick={() => {setAction('Repay');setAmount(asset === 'USDC' ? '100' : asset === 'ETH' ? '0.01' : '0.001');}}><ArrowDownLeft size={16}/>Repay</button><button onClick={() => {setAction('Withdraw');setAmount(asset === 'USDC' ? '100' : asset === 'ETH' ? '0.01' : '0.001');}}><ArrowDownLeft size={16}/>Withdraw</button><button onClick={() => {setAction('Transfer');setAmount(asset === 'USDC' ? '100' : asset === 'ETH' ? '0.01' : '0.001');}}><ArrowLeftRight size={16}/>Transfer</button><button onClick={() => setActive('Markets')}><Compass size={16}/>Explore markets</button></div></div>
        </>}
        <footer className="page-footer"><span>Crossflow · Paper trading simulation · Virtual wallet: {fmt(cash)} · {hydrated ? `${account.transactions.length} ledger entries · Saved in this browser` : 'Loading demo account…'}</span><span><span className="status-dot"/> Demo environment <i/> X Layer integration pending</span></footer>
      </div>
    </section>

    {action && <div className="modal-backdrop" onClick={() => setAction(null)}><div className="wallet-modal" onClick={e => e.stopPropagation()}><button className="modal-close icon-button" onClick={() => setAction(null)}><X size={18}/></button><div className="modal-mark"><Activity size={22}/></div><h2>{action} assets</h2><p>Paper trading simulation. This changes virtual balances only; no wallet or blockchain transaction is involved.</p><label className="sim-label">Asset</label><select className="sim-input" value={asset} onChange={e => setAsset(e.target.value)}>{['USDC','ETH','WBTC'].map(a => <option key={a}>{a}</option>)}</select>{action === 'Transfer' && <>
  <label className="sim-label">Source network</label>
  <select className="sim-input" value={sourceNetwork} onChange={e => setSourceNetwork(e.target.value)}>
    {['X Layer', 'Ethereum', 'Arbitrum'].map(n => <option key={n}>{n}</option>)}
  </select>

  <label className="sim-label">Destination network</label>
  <select className="sim-input" value={destinationNetwork} onChange={e => setDestinationNetwork(e.target.value)}>
    {['X Layer', 'Ethereum', 'Arbitrum'].filter(n => n !== sourceNetwork).map(n => <option key={n}>{n}</option>)}
  </select>
</>}<label className="sim-label">Amount ({asset})</label><input className="sim-input" type="number" min="0.00000001" step="any" value={amount} onChange={e => setAmount(e.target.value)}/><div className="sim-balance">
  Wallet: {account.wallet[asset as DemoAsset]} {asset}
  · Supplied: {positionsState.find(p => p.asset === asset)?.supplied ?? 0} {asset}
  · Debt: {positionsState.find(p => p.asset === asset)?.borrowed ?? 0} {asset}
</div><button className="sim-submit" onClick={executeAction}>Confirm {action.toLowerCase()}</button><div className="modal-note"><ShieldCheck size={14}/> Demo ledger only · no real funds at risk</div></div></div>}


    {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
  </main>;
}











