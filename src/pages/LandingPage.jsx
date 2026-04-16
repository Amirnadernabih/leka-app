import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import heroDashboard from '../assets/hero-dashboard.png';

export default function LandingPage() {
  const navigate = useNavigate();
  const [secondarySrc, setSecondarySrc] = React.useState(
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAUCLV16J8MdhF21uskYb1glR-h8K8XkBBgTrRf8CaRkdxEYAMsdXgD8O6T_HLUAUSTzwSXBySF1Z-0ryyMxZ-G-Y-Ph6r_fwy7Z8aGvjJOevJUWVuMnBtUEKQVZyYanOCirTk_d66W3iQLBMBSTaEL4gimCwjIPSGzoiR2V522NjuwDZeSoSONLzqpYpy2VLrl-Y6kWu0_E_FuQIsV8ryLA_Vgojl6OVq8P93LmbzvJdle1YTMLaQDyaZsGDikSyYG8f6RaV-VoKo'
  );

  const onStartNow = () => {
    navigate('/login');
  };

  return (
    <div className="landing-theme-light min-h-screen bg-background text-onSurface font-sans selection:bg-primary/15 selection:text-onPrimaryFixed">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(900px_circle_at_20%_10%,rgba(14,165,233,0.16),transparent_45%),radial-gradient(900px_circle_at_80%_30%,rgba(20,184,166,0.12),transparent_45%)]"></div>
      <nav className="fixed top-0 z-50 w-full px-6 py-3 bg-background/85 backdrop-blur-xl shadow-[0_12px_40px_rgba(2,132,199,0.10)] flex justify-between items-center border-b border-outlineVariant/60">
        <div className="flex items-center gap-8">
          <span className="text-2xl font-bold text-primary tracking-tighter font-headline">Leka-App</span>
        </div>
        <div className="flex items-center gap-4">
          <Button
            type="button"
            onClick={onStartNow}
            className="text-lg hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Start Now
          </Button>
        </div>
      </nav>

      <header className="relative pt-36 pb-28 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute right-[-20%] top-[-10%] w-[900px] h-[900px] rounded-full bg-[radial-gradient(closest-side,rgba(20,184,166,0.16),transparent_60%)] blur-[90px]" />
          <div className="absolute right-[10%] top-[5%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(closest-side,rgba(14,165,233,0.18),transparent_60%)] blur-[110px]" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-[860px]">
            <span className="inline-flex items-center gap-2 px-4 py-2 mb-6 text-[11px] font-bold tracking-[0.18em] uppercase bg-surfaceContainerLow text-onSurface rounded-full border border-outlineVariant/50 shadow-[0_8px_24px_rgba(2,6,23,0.06)]">
              <span className="w-[6px] h-[6px] rounded-full bg-primary/80" />
              Next-Gen Threat Intelligence
            </span>
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-onSurface mb-6 leading-[0.92] font-headline">
              Detect Data Leaks
            </h1>
            <p className="max-w-[720px] text-lg md:text-xl text-onSurfaceVariant leading-relaxed mb-14">
              Secure your business with 24/7 dark web monitoring and real-time threat intelligence. Leka-App is the obsidian
              shield for your digital assets.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <Button
                type="button"
                onClick={onStartNow}
                size="lg"
                className="text-lg hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Start Now
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="text-lg hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background bg-white/80"
              >
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </header>

      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-surfaceContainerHigh rounded-xl p-2 shadow-ambient relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/15 to-secondary/15 blur opacity-50"></div>
              <div className="relative rounded-lg border border-outlineVariant/60 overflow-hidden bg-surfaceContainer backdrop-blur-[12px]">
                <div className="flex items-center gap-2 px-4 py-3 bg-surfaceContainerLow border-b border-outlineVariant/60">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-tertiary/40"></div>
                    <div className="w-3 h-3 rounded-full bg-primary/40"></div>
                    <div className="w-3 h-3 rounded-full bg-secondary/40"></div>
                  </div>
                  <div className="mx-auto text-xs text-onSurfaceVariant font-mono">leka-cloud-v4.2.0/dashboard</div>
                </div>
                <div className="p-6">
                  <img
                    className="w-full h-auto rounded-lg shadow-inner"
                    alt="Leka-App dashboard overview with system status, companies, users, and recent activity"
                    src={heroDashboard}
                  />
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-surfaceContainer p-6 rounded-xl border border-outlineVariant/60 shadow-ambient transition-all duration-fast ease-sentinel hover:-translate-y-0.5 hover:shadow-[0_30px_60px_rgba(2,132,199,0.10)]">
                <span className="material-symbols-outlined text-primary text-3xl mb-4 block">security</span>
                <h3 className="text-xl font-bold mb-2 font-headline">Immutable Logs</h3>
                <p className="text-sm text-onSurfaceVariant">
                  Every threat detected is cryptographically sealed in our ledger for forensic audit integrity.
                </p>
              </div>
              <div className="bg-surfaceContainer p-6 rounded-xl border border-outlineVariant/60 shadow-ambient transition-all duration-fast ease-sentinel hover:-translate-y-0.5 hover:shadow-[0_30px_60px_rgba(20,184,166,0.10)]">
                <span className="material-symbols-outlined text-secondary text-3xl mb-4 block">bolt</span>
                <h3 className="text-xl font-bold mb-2 font-headline">0.4s Latency</h3>
                <p className="text-sm text-onSurfaceVariant">
                  Real-time alerts delivered to Slack, PagerDuty, or Email before the breach expands.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-surfaceContainerLow">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 font-headline">Surgical Precision</h2>
            <div className="h-1 w-20 bg-primary mx-auto rounded-full"></div>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group relative p-8 bg-surfaceContainer rounded-2xl border border-outlineVariant/60 hover:bg-surfaceContainerHigh transition-colors duration-fast ease-sentinel">
              <div className="text-7xl font-black text-outlineVariant/20 absolute top-4 right-6 group-hover:text-primary/20 transition-colors">
                01
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10 text-primary mb-6">
                <span className="material-symbols-outlined">domain</span>
              </div>
              <h4 className="text-2xl font-bold mb-3 font-headline">Add Domains</h4>
              <p className="text-onSurfaceVariant leading-relaxed">
                Simply input your corporate domains and subdomains. Our system handles the discovery of related digital
                assets automatically.
              </p>
            </div>
            <div className="group relative p-8 bg-surfaceContainer rounded-2xl border border-outlineVariant/60 hover:bg-surfaceContainerHigh transition-colors duration-fast ease-sentinel">
              <div className="text-7xl font-black text-outlineVariant/20 absolute top-4 right-6 group-hover:text-secondary/20 transition-colors">
                02
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-secondary/10 text-secondary mb-6">
                <span className="material-symbols-outlined">search_check</span>
              </div>
              <h4 className="text-2xl font-bold mb-3 font-headline">Continuous Scanning</h4>
              <p className="text-onSurfaceVariant leading-relaxed">
                Our AI-driven crawlers traverse the dark web and surface web 24/7/365, looking for credentials, PII, and
                leaked source code.
              </p>
            </div>
            <div className="group relative p-8 bg-surfaceContainer rounded-2xl border border-outlineVariant/60 hover:bg-surfaceContainerHigh transition-colors duration-fast ease-sentinel">
              <div className="text-7xl font-black text-outlineVariant/20 absolute top-4 right-6 group-hover:text-tertiary/20 transition-colors">
                03
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-tertiary/10 text-tertiary mb-6">
                <span className="material-symbols-outlined">notifications_active</span>
              </div>
              <h4 className="text-2xl font-bold mb-3 font-headline">Instant Alerts</h4>
              <p className="text-onSurfaceVariant leading-relaxed">
                When a match is found, receive high-fidelity alerts with remediation steps. Take action immediately to
                rotate keys or block IPs.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/2">
              <h2 className="text-4xl md:text-5xl font-bold mb-8 font-headline">
                Enterprise-Grade <br />
                <span className="text-primary">Sentinel Protection</span>
              </h2>
              <ul className="space-y-8">
                <li className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-surfaceContainerLow flex items-center justify-center border border-outlineVariant/60">
                    <span className="material-symbols-outlined text-secondary">verified_user</span>
                  </div>
                  <div>
                    <h5 className="text-lg font-bold mb-1">Domain Monitoring</h5>
                    <p className="text-onSurfaceVariant text-sm">
                      Full-spectrum visibility over your corporate domain landscape, including shadow IT and forgotten dev
                      environments.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-surfaceContainerLow flex items-center justify-center border border-outlineVariant/60">
                    <span className="material-symbols-outlined text-secondary">monitoring</span>
                  </div>
                  <div>
                    <h5 className="text-lg font-bold mb-1">Real-time Alerts</h5>
                    <p className="text-onSurfaceVariant text-sm">
                      Push notifications that matter. We filter out the noise so your team only acts on verified,
                      high-risk threats.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-surfaceContainerLow flex items-center justify-center border border-outlineVariant/60">
                    <span className="material-symbols-outlined text-secondary">visibility</span>
                  </div>
                  <div>
                    <h5 className="text-lg font-bold mb-1">Dark Web Deep Scanning</h5>
                    <p className="text-onSurfaceVariant text-sm">
                      Access to proprietary dark web databases and forums where hackers trade corporate secrets and
                      credentials.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="lg:w-1/2 relative">
              <div className="absolute inset-0 bg-primary/15 blur-[100px] rounded-full scale-75 opacity-60 z-0"></div>
              <div className="relative z-10 bg-surfaceContainer rounded-3xl p-8 border border-outlineVariant/60 shadow-ambient">
                <img
                  className="rounded-2xl w-full h-auto shadow-inner border border-outlineVariant/40"
                  alt="close up of server racks with blue and green led lights in a data center futuristic aesthetic"
                  src={secondarySrc}
                  onError={() => setSecondarySrc(heroDashboard)}
                />
                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="p-4 bg-surfaceContainerLow rounded-xl border border-outlineVariant/60">
                    <div className="text-3xl font-bold text-primary mb-1">99.9%</div>
                    <div className="text-xs uppercase tracking-widest text-onSurfaceVariant">Uptime SLA</div>
                  </div>
                  <div className="p-4 bg-surfaceContainerLow rounded-xl border border-outlineVariant/60">
                    <div className="text-3xl font-bold text-secondary mb-1">12M+</div>
                    <div className="text-xs uppercase tracking-widest text-onSurfaceVariant">Threats Blocked</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-background w-full py-12 border-t border-outlineVariant/60">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <span className="text-lg font-bold text-onSurface mb-4 block font-headline">Leka-App</span>
            <p className="text-onSurfaceVariant text-xs leading-relaxed max-w-xs normal-case">
              Obsidian Sentinel Security. Protecting digital frontiers with uncompromising precision.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-xs uppercase tracking-widest text-primary">Product</span>
            <a
              className="text-xs uppercase tracking-widest text-onSurfaceVariant hover:text-secondary transition-all duration-fast ease-sentinel opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              href="#"
            >
              Features
            </a>
            <a
              className="text-xs uppercase tracking-widest text-onSurfaceVariant hover:text-secondary transition-all duration-fast ease-sentinel opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              href="#"
            >
              Pricing
            </a>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-xs uppercase tracking-widest text-primary">Resources</span>
            <a
              className="text-xs uppercase tracking-widest text-onSurfaceVariant hover:text-secondary transition-all duration-fast ease-sentinel opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              href="#"
            >
              Privacy
            </a>
            <a
              className="text-xs uppercase tracking-widest text-onSurfaceVariant hover:text-secondary transition-all duration-fast ease-sentinel opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              href="#"
            >
              Terms
            </a>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-xs uppercase tracking-widest text-primary">Contact</span>
            <a
              className="text-xs uppercase tracking-widest text-onSurfaceVariant hover:text-secondary transition-all duration-fast ease-sentinel opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              href="#"
            >
              Support
            </a>
            <a
              className="text-xs uppercase tracking-widest text-onSurfaceVariant hover:text-secondary transition-all duration-fast ease-sentinel opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              href="#"
            >
              Sales
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-8 mt-12 pt-8 border-t border-outlineVariant/60">
          <p className="text-xs uppercase tracking-widest text-onSurfaceVariant">© 2024 Leka-App. Obsidian Sentinel Security.</p>
        </div>
      </footer>
    </div>
  );
}
