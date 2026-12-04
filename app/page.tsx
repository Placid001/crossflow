import Link from 'next/link';
import {

  ArrowRight, ArrowUpRight, ShieldCheck, Layers3, Zap,
  Activity, Globe2, TrendingUp, Network, LockKeyhole
} from 'lucide-react';
import Brand from '../components/Brand';

const features = [
  {
    icon: Layers3,
    title: 'Lend across ecosystems',
    description: 'Put your digital assets to work across supported lending markets, with a clearer view of rates, liquidity and opportunities.',
    tag: 'SMART SUPPLY',
  },
  {
    icon: Network,
    title: 'Move value across chains',
    description: 'Explore cross-chain routes and manage transfers through one connected experience.',
    tag: 'CROSS-CHAIN',
  },
  {
    icon: ShieldCheck,
    title: 'Understand your risk',
    description: 'See your positions, borrowing exposure and risk indicators in one place before making decisions.',
    tag: 'RISK INTELLIGENCE',
  },
];

const networks = ['Ethereum', 'Arbitrum', 'Optimism', 'Polygon', 'Base', 'BNB Chain', 'Avalanche', 'Scroll', 'X Layer'];

export default function LandingPage() {
  return (
    <main className="cf-landing">
      <header className="cf-public-nav">
        <Link href="/" className="cf-public-brand" aria-label="Crossflow home">
          <Brand className="landing-brand" />
        </Link>

        <nav className="cf-public-links">
          <a href="#platform">Platform</a>
          <a href="#ecosystem">Ecosystem</a>
          <a href="#security">Risk intelligence</a>
        </nav>

        <Link href="/dashboard" className="cf-nav-launch">
          Launch App <ArrowUpRight size={16} />
        </Link>
      </header>

      <section className="cf-hero">
        <div className="cf-hero-copy">
          <div className="cf-kicker"><span /> THE INTELLIGENCE LAYER FOR DEFI</div>
          <h1>Your assets.<br />Every chain.<br /><span>One flow.</span></h1>
          <p className="cf-hero-description">
            A smarter way to lend, borrow and move across decentralized finance.
            Discover opportunities and manage your cross-chain positions with clarity.
          </p>
          <div className="cf-hero-actions">
            <Link href="/dashboard" className="cf-primary-cta">
              Launch Crossflow <ArrowUpRight size={18} />
            </Link>
            <a href="#platform" className="cf-secondary-cta">
              Explore the platform <ArrowRight size={16} />
            </a>
          </div>
          <div className="cf-hero-proof">
            <span><ShieldCheck size={15} /> Risk-aware insights</span>
            <i />
            <span><Globe2 size={15} /> Multi-chain by design</span>
          </div>
        </div>

        <div className="cf-hero-art" aria-label="Abstract illustration of connected blockchain networks">
          <div className="cf-art-glow cf-art-glow-one" />
          <div className="cf-art-glow cf-art-glow-two" />
          <div className="cf-orbit cf-orbit-one" />
          <div className="cf-orbit cf-orbit-two" />
          <div className="cf-orbit cf-orbit-three" />
          <div className="cf-art-grid" />
          <div className="cf-core">
            <strong>CROSSFLOW</strong>
            <small>CONNECTED FINANCE</small>
          </div>
          <div className="cf-chain-node cf-node-eth"><img className="cf-node-logo" src="https://coin-logos.simplr.sh/images/ethereum/standard.png" alt="Ethereum" /></div>
          <div className="cf-chain-node cf-node-arb"><img className="cf-node-logo" src="https://coin-logos.simplr.sh/images/wrapped-bitcoin/standard.png" alt="Wrapped Bitcoin" /></div>
          <div className="cf-chain-node cf-node-base"><img className="cf-node-logo" src="https://coin-logos.simplr.sh/images/usd-coin/standard.png" alt="USD Coin" /></div>
          <div className="cf-chain-node cf-node-xlayer"><img className="cf-node-logo" src="https://coin-logos.simplr.sh/images/okb/standard.png" alt="OKB X Layer" /></div>
          <div className="cf-art-caption"><span /> ONE INTERFACE. MULTIPLE ECOSYSTEMS.</div>
        </div>
        <div className="cf-hero-bottom-line" />
      </section>

      <section className="cf-network-strip" id="ecosystem">
        <div className="cf-network-intro">
          <span>BUILT FOR A MULTI-CHAIN WORLD</span>
          <strong>One experience.<br />Multiple ecosystems.</strong>
        </div>
        <div className="cf-network-list">
          {networks.map((network) => <span key={network}>{network}</span>)}
        </div>
      </section>

      <section className="cf-platform-section" id="platform">
        <div className="cf-section-heading">
          <div>
            <div className="cf-kicker"><span /> THE CROSSFLOW EXPERIENCE</div>
            <h2>DeFi is complex.<br /><span>Your interface shouldn&apos;t be.</span></h2>
          </div>
          <p>Everything you need to navigate lending and borrowing opportunities, understand your exposure and make more informed decisions.</p>
        </div>

        <div className="cf-feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article className="cf-feature-card" key={feature.title}>
                <div className="cf-feature-top">
                  <span className="cf-feature-icon"><Icon size={21} /></span>
                  <span className="cf-feature-number">0{index + 1}</span>
                </div>
                <span className="cf-feature-tag">{feature.tag}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <Link href="/dashboard" className="cf-feature-link">Explore in app <ArrowUpRight size={15} /></Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="cf-intelligence" id="security">
        <div className="cf-intelligence-visual">
          <div className="cf-intel-ring cf-intel-ring-one" />
          <div className="cf-intel-ring cf-intel-ring-two" />
          <div className="cf-intel-center"><Activity size={35} /></div>
          <div className="cf-intel-chip cf-chip-top"><ShieldCheck size={15} /> POSITION AWARENESS</div>
          <div className="cf-intel-chip cf-chip-bottom"><Zap size={15} /> ACTIONABLE INSIGHTS</div>
        </div>
        <div className="cf-intelligence-copy">
          <div className="cf-kicker"><span /> SEE THE BIGGER PICTURE</div>
          <h2>More clarity.<br /><span>Better decisions.</span></h2>
          <p>Crossflow brings market information, portfolio visibility and risk intelligence together, helping you understand what is happening across your DeFi activity.</p>
          <ul>
            <li><ShieldCheck size={17} /> Understand position and borrowing risk</li>
            <li><TrendingUp size={17} /> Compare market opportunities</li>
            <li><LockKeyhole size={17} /> Stay in control of your connected wallet</li>
          </ul>
          <Link href="/dashboard" className="cf-primary-cta">Explore the dashboard <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className="cf-final-cta">
        <div className="cf-final-glow" />
        <div className="cf-kicker"><span /> YOUR CROSS-CHAIN JOURNEY STARTS HERE</div>
        <h2>Bring your DeFi world<br /><span>into one flow.</span></h2>
        <p>Explore lending, borrowing and cross-chain intelligence with Crossflow.</p>
        <Link href="/dashboard" className="cf-primary-cta">Launch Crossflow <ArrowUpRight size={18} /></Link>
      </section>

      <footer className="cf-public-footer">
        <Link href="/" className="cf-public-brand">
          <Brand className="landing-brand" />
        </Link>
        <span>Intelligent cross-chain finance.</span>
        <span>© 2026 Crossflow</span>
      </footer>
    </main>
  );
}


