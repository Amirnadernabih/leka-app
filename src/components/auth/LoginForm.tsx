import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../contexts/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap');

  .auth * { box-sizing: border-box; }

  .auth {
    --white:       #ffffff;
    --bg:          #f5f7fa;
    --surface:     #ffffff;
    --border:      #e8ecf0;
    --border-mid:  #d0d7df;

    --blue:        #2563eb;
    --blue-lt:     #eff4ff;
    --blue-mid:    #bfcffd;

    --green:       #16a34a;
    --green-lt:    #f0fdf4;
    --green-mid:   #bbf7d0;

    --amber:       #d97706;
    --amber-lt:    #fffbeb;
    --amber-mid:   #fde68a;

    --red:         #dc2626;
    --red-lt:      #fef2f2;
    --red-mid:     #fecaca;

    --slate-50:    #f8fafc;
    --slate-100:   #f1f5f9;
    --slate-200:   #e2e8f0;
    --slate-400:   #94a3b8;
    --slate-500:   #64748b;
    --slate-700:   #334155;
    --slate-900:   #0f172a;

    --radius-sm:   10px;
    --radius-md:   14px;
    --radius-lg:   18px;

    --shadow-xs:   0 1px 2px rgba(15,23,42,0.04);
    --shadow-sm:   0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04);
    --shadow-md:   0 10px 30px rgba(15,23,42,0.10), 0 2px 10px rgba(15,23,42,0.05);

    font-family: 'Plus Jakarta Sans', sans-serif;
    color: var(--slate-900);
  }

  /* ── Page shell ── */
  .auth-page {
    min-height: 100vh;
    background:
      radial-gradient(900px circle at 18% 0%, rgba(37,99,235,0.10), transparent 55%),
      radial-gradient(900px circle at 85% 25%, rgba(124,58,237,0.08), transparent 55%),
      var(--bg);
    padding: 32px 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  /* ── Layout ── */
  .auth-wrap {
    width: 100%;
    max-width: 1040px;
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    grid-template-areas: 'side card';
    gap: 18px;
    position: relative;
  }
  .auth-side, .auth-card { will-change: transform, opacity, filter; }

  @media (max-width: 980px) {
    .auth-wrap { grid-template-columns: 1fr; max-width: 560px; }
  }

  /* ── Dark side panel ── */
  .auth-side {
    border-radius: 24px;
    background:
      radial-gradient(900px circle at 20% 0%, rgba(37,99,235,0.30), transparent 55%),
      radial-gradient(900px circle at 80% 35%, rgba(124,58,237,0.22), transparent 55%),
      linear-gradient(180deg, #0b1220, #0f172a);
    border: 1px solid rgba(226,232,240,0.10);
    box-shadow: 0 30px 80px rgba(2,6,23,0.35);
    overflow: hidden;
    position: relative;
    padding: 26px;
    color: rgba(226,232,240,0.96);
    grid-area: side;
  }
  .auth-side::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(1px 1px at 20px 20px, rgba(226,232,240,0.20), transparent 40%),
      radial-gradient(1px 1px at 60px 80px, rgba(226,232,240,0.14), transparent 40%),
      radial-gradient(1px 1px at 120px 50px, rgba(226,232,240,0.10), transparent 40%);
    background-size: 160px 140px;
    opacity: 0.45;
    pointer-events: none;
  }

  /* ── Brand ── */
  .auth-brand {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 18px;
    z-index: 1;
  }
  .auth-logo {
    width: 38px; height: 38px;
    border-radius: 12px;
    background: rgba(226,232,240,0.08);
    border: 1px solid rgba(226,232,240,0.12);
    display: grid; place-items: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.20);
  }
  .auth-logo svg { width: 20px; height: 20px; }
  .auth-name { font-weight: 800; letter-spacing: -0.03em; font-size: 18px; }
  .auth-tag { color: rgba(226,232,240,0.70); font-size: 12.5px; margin-top: 2px; }

  .auth-hero { position: relative; z-index: 1; margin-top: 18px; }
  .auth-kicker {
    display: inline-flex; gap: 8px; align-items: center;
    padding: 7px 10px; border-radius: 999px;
    font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: rgba(226,232,240,0.82);
    border: 1px solid rgba(226,232,240,0.14);
    background: rgba(15,23,42,0.55);
    backdrop-filter: blur(10px);
  }
  .auth-title {
    margin-top: 14px; font-weight: 900;
    letter-spacing: -0.04em; line-height: 1.05; font-size: 40px;
  }
  @media (max-width: 980px) { .auth-title { font-size: 34px; } }
  .auth-title span {
    background: linear-gradient(90deg, rgba(56,189,248,1), rgba(99,102,241,1));
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .auth-lead {
    margin-top: 12px; color: rgba(226,232,240,0.72);
    font-size: 14px; line-height: 1.6; max-width: 52ch;
  }

  .auth-pills {
    position: relative; z-index: 1;
    display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px;
  }
  .pill {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 9px 12px; border-radius: 14px;
    background: rgba(15,23,42,0.55);
    border: 1px solid rgba(226,232,240,0.12);
    color: rgba(226,232,240,0.88); font-size: 12.5px; font-weight: 600;
  }
  .pill svg { width: 16px; height: 16px; opacity: 0.95; }

  /* ── White card ── */
  .auth-card {
    border-radius: 24px;
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-md);
    overflow: hidden;
    grid-area: card;
  }
  .auth-card-hdr {
    padding: 18px 22px;
    border-bottom: 1px solid var(--border);
    background: var(--slate-50);
  }
  .auth-card-title {
    font-size: 15px; font-weight: 800;
    letter-spacing: -0.02em; color: var(--slate-900); margin: 0;
  }
  .auth-card-sub { margin-top: 4px; font-size: 12.5px; color: var(--slate-500); }
  .auth-card-body { padding: 18px 22px 22px; }

  /* ── Fields ── */
  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
  .field-lbl {
    font-size: 11px; font-weight: 800;
    letter-spacing: .09em; text-transform: uppercase; color: var(--slate-500);
  }
  .f-input {
    width: 100%; border: 1px solid var(--border);
    background: var(--white); border-radius: var(--radius-sm);
    padding: 10px 12px; font-size: 13.5px; color: var(--slate-900);
    outline: none; box-shadow: var(--shadow-xs);
    transition: border-color .15s, box-shadow .15s;
  }
  .f-input::placeholder { color: var(--slate-400); }
  .f-input:focus { border-color: var(--blue); box-shadow: 0 0 0 4px rgba(37,99,235,.10); }

  .f-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 10px 0 16px; }
  .f-check { display: inline-flex; align-items: center; gap: 10px; font-size: 13px; color: var(--slate-700); font-weight: 600; }
  .f-check input { width: 16px; height: 16px; accent-color: var(--blue); }

  .link { color: var(--blue); font-weight: 700; font-size: 13px; text-decoration: none; }
  .link:hover { color: #1d4ed8; }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    padding: 10px 14px; border-radius: 12px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 13.5px; font-weight: 800;
    cursor: pointer; border: 1px solid transparent;
    transition: transform .14s, box-shadow .14s, background .14s;
    white-space: nowrap; width: 100%;
  }
  .btn:disabled { opacity: 0.55; pointer-events: none; }
  .btn-primary {
    background: var(--blue); color: #fff;
    border-color: rgba(37,99,235,0.55);
    box-shadow: 0 8px 18px rgba(37,99,235,0.22);
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 12px 26px rgba(37,99,235,0.26); background: #1d4ed8; }

  .err {
    border-radius: 14px; border: 1px solid var(--red-mid);
    background: var(--red-lt); color: var(--red);
    padding: 10px 12px; font-size: 13px; font-weight: 700;
  }
  .err-txt { color: var(--red); font-size: 12.5px; font-weight: 700; }

  .pw-wrap { position: relative; }
  .pw-btn {
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    width: 34px; height: 34px; border-radius: 10px;
    border: 1px solid var(--border); background: var(--slate-50);
    color: var(--slate-500); display: grid; place-items: center;
    cursor: pointer; transition: background .12s, color .12s, border-color .12s;
  }
  .pw-btn:hover { background: var(--slate-100); color: var(--slate-700); border-color: var(--border-mid); }
  .pw-btn svg { width: 16px; height: 16px; }

  .auth-foot {
    margin-top: 12px; text-align: center;
    font-size: 13px; color: var(--slate-500); font-weight: 600;
  }

  /* ═══════════════════════════════════════════
     CINEMATIC TRANSITION SYSTEM
  ═══════════════════════════════════════════ */

  /* The full-screen morph overlay */
  .morph-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* SVG blob that expands from the click origin */
  .morph-blob {
    position: fixed;
    border-radius: 50%;
    background: linear-gradient(135deg, #0b1220 0%, #1e3a8a 50%, #0f172a 100%);
    transform: scale(0);
    transform-origin: var(--ox, 50%) var(--oy, 50%);
    transition: none;
    pointer-events: none;
    z-index: 9998;
  }
  .morph-blob.expanding {
    transition: transform 1100ms cubic-bezier(0.76, 0, 0.24, 1);
    transform: scale(1);
  }

  /* Logo that morphs in the center during transition */
  .morph-logo {
    position: fixed;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%) scale(0);
    z-index: 9999;
    display: flex;
    align-items: center;
    gap: 12px;
    opacity: 0;
    pointer-events: none;
    transition: none;
  }
  .morph-logo.visible {
    transition: transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1) 120ms,
                opacity 350ms ease 120ms;
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  .morph-logo.fade-out {
    transition: transform 350ms ease, opacity 350ms ease;
    transform: translate(-50%, -50%) scale(1.15);
    opacity: 0;
  }
  .morph-logo-icon {
    width: 52px; height: 52px; border-radius: 16px;
    background: rgba(226,232,240,0.08);
    border: 1px solid rgba(226,232,240,0.18);
    display: grid; place-items: center;
    box-shadow: 0 20px 60px rgba(0,0,0,0.4);
  }
  .morph-logo-icon svg { width: 28px; height: 28px; color: white; }
  .morph-logo-text {
    color: white; font-weight: 900;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 22px; letter-spacing: -0.04em;
  }

  /* Card exit animations */
  .auth-card.exiting {
    animation: cardExit 700ms cubic-bezier(0.55, 0, 1, 0.45) forwards;
  }
  .auth-side.exiting {
    animation: sideExit 620ms cubic-bezier(0.55, 0, 1, 0.45) forwards;
    animation-delay: 80ms;
  }

  @keyframes cardExit {
    0%   { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
    40%  { opacity: 0.6; transform: scale(0.97) translateY(-8px); filter: blur(1px); }
    100% { opacity: 0; transform: scale(0.92) translateY(-20px); filter: blur(4px); }
  }
  @keyframes sideExit {
    0%   { opacity: 1; transform: scale(1) translateX(0); filter: blur(0px); }
    100% { opacity: 0; transform: scale(0.95) translateX(-16px); filter: blur(3px); }
  }

  /* Particle burst canvas */
  .morph-particles {
    position: fixed;
    inset: 0;
    z-index: 9997;
    pointer-events: none;
  }

  /* Page enter animation (applied on the NEW page when it mounts) */
  @keyframes pageEnter {
    0%   { opacity: 0; transform: translateY(24px) scale(0.97); filter: blur(6px); }
    60%  { opacity: 1; filter: blur(0px); }
    100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0px); }
  }
  .auth-wrap.entering .auth-card {
    animation: pageEnter 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    animation-delay: 120ms;
    opacity: 0;
  }
  .auth-wrap.entering .auth-side {
    animation: pageEnter 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    animation-delay: 0ms;
    opacity: 0;
  }
`;

/* ── Particle burst helper ── */
function spawnParticles(canvas: HTMLCanvasElement, ox: number, oy: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#38bdf8', '#6366f1', '#a78bfa', '#e0f2fe', '#bfdbfe'];
  const particles = Array.from({ length: 36 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4;
    return {
      x: ox, y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 2 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: 0.010 + Math.random() * 0.013,
    };
  });

  let frame: number;
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.94; p.vy *= 0.94;
      p.vy += 0.18;
      p.alpha -= p.decay;
      if (p.alpha > 0) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    if (alive) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login, state } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [entering, setEntering] = useState(true);

  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  /* Remove entering class after animation */
  useEffect(() => {
    const t = setTimeout(() => setEntering(false), 1100);
    return () => clearTimeout(t);
  }, []);

  const onSubmit = async (data: LoginFormData) => {
    const success = await login(data);
    if (success) navigate('/dashboard');
  };

  const goToRegister = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isTransitioning) return;
    setIsTransitioning(true);

    const blob = blobRef.current;
    const logo = logoRef.current;
    const canvas = canvasRef.current;
    const card = cardRef.current;
    const side = sideRef.current;

    /* Click origin for blob expand */
    const ox = e.clientX;
    const oy = e.clientY;
    const pxPct = (ox / window.innerWidth) * 100;
    const pyPct = (oy / window.innerHeight) * 100;

    /* Blob sizing — must cover entire screen from click point */
    const maxDist = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(window.innerWidth - ox, oy),
      Math.hypot(ox, window.innerHeight - oy),
      Math.hypot(window.innerWidth - ox, window.innerHeight - oy),
    );
    const size = maxDist * 2.2;

    if (blob) {
      blob.style.width  = `${size}px`;
      blob.style.height = `${size}px`;
      blob.style.left   = `${ox - size / 2}px`;
      blob.style.top    = `${oy - size / 2}px`;
      blob.style.setProperty('--ox', `${pxPct}%`);
      blob.style.setProperty('--oy', `${pyPct}%`);
    }

    /* Particle burst */
    if (canvas) spawnParticles(canvas, ox, oy);

    /* Step 1: Cards exit */
    card?.classList.add('exiting');
    side?.classList.add('exiting');

    /* Step 2: Blob expands — wait for cards to begin fading */
    await new Promise(r => setTimeout(r, 160));
    blob?.classList.add('expanding');

    /* Step 3: Logo pops in — midway through blob expansion */
    await new Promise(r => setTimeout(r, 480));
    logo?.classList.add('visible');

    /* Step 4: Logo lingers, then fades out */
    await new Promise(r => setTimeout(r, 600));
    logo?.classList.replace('visible', 'fade-out');

    await new Promise(r => setTimeout(r, 380));
    navigate('/register');
  };

  return (
    <>
      <style>{styles}</style>
      <div className="auth">
        {/* Morph overlay elements */}
        <canvas ref={canvasRef} className="morph-particles" />
        <div ref={blobRef} className="morph-blob" />
        <div ref={logoRef} className="morph-logo">
          <div className="morph-logo-icon">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6V4m0 16v-2m6-6h2M4 12H2m15.364-6.364l1.414-1.414M5.222 18.778l-1.414 1.414M18.778 18.778l1.414 1.414M5.222 5.222L3.808 3.808" />
            </svg>
          </div>
          <div className="morph-logo-text">Leka-App</div>
        </div>

        <div className="auth-page">
          <div className={`auth-wrap ${entering ? 'entering' : ''}`} ref={wrapRef}>

            <aside className="auth-side" ref={sideRef}>
              <div className="auth-brand">
                <div className="auth-logo">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 6V4m0 16v-2m6-6h2M4 12H2m15.364-6.364l1.414-1.414M5.222 18.778l-1.414 1.414M18.778 18.778l1.414 1.414M5.222 5.222L3.808 3.808" />
                  </svg>
                </div>
                <div>
                  <div className="auth-name">Leka-App</div>
                  <div className="auth-tag">Cybersecurity Sentinel</div>
                </div>
              </div>

              <div className="auth-hero">
                <div className="auth-kicker">Secure access</div>
                <div className="auth-title">
                  Monitor leaks with <span>enterprise clarity</span>.
                </div>
                <div className="auth-lead">
                  Sign in to view monitored domains, investigate alerts, and manage your organization's security posture.
                </div>
              </div>

              <div className="auth-pills">
                <div className="pill">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Real-time alerts
                </div>
                <div className="pill">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Fast investigations
                </div>
                <div className="pill">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2v1h6v-1c0-1.105-1.343-2-3-2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 11h12v8a2 2 0 01-2 2H8a2 2 0 01-2-2v-8z" />
                  </svg>
                  Role-based access
                </div>
              </div>
            </aside>

            <section className="auth-card" aria-label="Sign in form" ref={cardRef}>
              <div className="auth-card-hdr">
                <h2 className="auth-card-title">Sign in</h2>
                <div className="auth-card-sub">Use your email and password to continue.</div>
              </div>
              <div className="auth-card-body">
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <div className="field">
                    <label className="field-lbl" htmlFor="email">Email</label>
                    <input
                      id="email" type="email" autoComplete="email"
                      placeholder="name@company.com" className="f-input"
                      {...register('email')}
                    />
                    {errors.email?.message && <div className="err-txt">{errors.email.message}</div>}
                  </div>

                  <div className="field">
                    <label className="field-lbl" htmlFor="password">Password</label>
                    <div className="pw-wrap">
                      <input
                        id="password" type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password" placeholder="••••••••"
                        className="f-input" style={{ paddingRight: 52 }}
                        {...register('password')}
                      />
                      <button type="button" className="pw-btn" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password visibility">
                        {showPassword ? (
                          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.12-.88M9.88 9.88A3 3 0 0115 12" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.88 5.09A10.02 10.02 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.02 10.02 0 01-3.232 4.982M6.11 6.11A10.02 10.02 0 002.458 12c1.274 4.057 5.064 7 9.542 7a10.02 10.02 0 003.89-.78" />
                          </svg>
                        ) : (
                          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {errors.password?.message && <div className="err-txt">{errors.password.message}</div>}
                  </div>

                  <div className="f-row">
                    <label className="f-check" htmlFor="remember-me">
                      <input id="remember-me" name="remember-me" type="checkbox" />
                      Remember me
                    </label>
                    <Link to="/forgot-password" className="link">Forgot password?</Link>
                  </div>

                  {state.error && <div className="err">{state.error}</div>}

                  <button className="btn btn-primary" type="submit" disabled={isSubmitting || state.isLoading}>
                    {isSubmitting || state.isLoading ? 'Signing in…' : 'Sign in'}
                  </button>

                  <div className="auth-foot">
                    Don&apos;t have an account?{' '}
                    <Link className="link" to="/register" onClick={goToRegister}>
                      Create one
                    </Link>
                  </div>
                </form>
              </div>
            </section>

          </div>
        </div>
      </div>
    </>
  );
};

export default LoginForm;