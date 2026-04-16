import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';

const registerSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one digit'),
  confirmPassword: z.string(),
  company_name: z.string().min(2, 'Company name must be at least 2 characters'),
  company_description: z.string().optional(),
  contact_email: z.string().email('Please enter a valid contact email address'),
  terms: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Fira+Code:wght@400;500&display=swap');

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

    --purple:      #7c3aed;
    --purple-lt:   #f5f3ff;
    --purple-mid:  #ddd6fe;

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

  .auth-wrap {
    width: 100%;
    max-width: 1120px;
    display: grid;
    grid-template-columns: 1fr 1.15fr;
    grid-template-areas: 'card side';
    gap: 18px;
    align-items: stretch;
    position: relative;
  }
  .auth-side, .auth-card { will-change: transform, opacity, filter; }

  @media (max-width: 980px) {
    .auth-wrap { grid-template-columns: 1fr; max-width: 620px; }
  }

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

  .auth-brand {
    position: relative; display: flex; align-items: center;
    gap: 10px; margin-bottom: 18px; z-index: 1;
  }
  .auth-logo {
    width: 38px; height: 38px; border-radius: 12px;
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
    font-size: 11px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase;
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
    font-size: 14px; line-height: 1.6; max-width: 56ch;
  }

  .auth-steps {
    position: relative; z-index: 1;
    margin-top: 18px; display: flex; flex-direction: column; gap: 10px;
  }
  .auth-steps::before {
    content: '';
    position: absolute; left: 25px; top: 16px; bottom: 16px;
    width: 1px; background: rgba(226,232,240,0.14); pointer-events: none;
  }
  .step {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: 16px;
    background: rgba(15,23,42,0.55);
    border: 1px solid rgba(226,232,240,0.12);
    color: rgba(226,232,240,0.88); position: relative;
  }
  .step-dot {
    width: 26px; height: 26px; border-radius: 10px;
    display: grid; place-items: center;
    font-weight: 900; font-size: 12px;
    border: 1px solid rgba(226,232,240,0.16);
    background: rgba(226,232,240,0.08);
  }
  .step.active { border-color: rgba(56,189,248,0.35); box-shadow: 0 16px 40px rgba(2,6,23,0.22); }
  .step.active .step-dot { background: rgba(56,189,248,0.16); border-color: rgba(56,189,248,0.30); }
  .step.done { opacity: 0.92; }
  .step.done .step-dot { background: rgba(20,184,166,0.16); border-color: rgba(20,184,166,0.28); }
  .step-dot svg { width: 14px; height: 14px; }
  .step .step-meta { display: flex; flex-direction: column; gap: 2px; }
  .step .step-name { font-weight: 800; letter-spacing: -0.01em; font-size: 13px; }
  .step .step-sub { font-size: 12px; color: rgba(226,232,240,0.64); }

  .auth-card {
    border-radius: 24px; background: var(--surface);
    border: 1px solid var(--border); box-shadow: var(--shadow-md);
    overflow: hidden; display: flex; flex-direction: column;
    grid-area: card;
  }
  .auth-card-hdr {
    padding: 18px 22px; border-bottom: 1px solid var(--border);
    background: var(--slate-50);
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .auth-card-title { font-size: 15px; font-weight: 900; letter-spacing: -0.02em; margin: 0; color: var(--slate-900); }
  .auth-card-sub { margin-top: 4px; font-size: 12.5px; color: var(--slate-500); font-weight: 600; }
  .auth-card-body { padding: 18px 22px 22px; }

  .progress {
    width: 160px; height: 10px; border-radius: 999px;
    background: var(--slate-200); overflow: hidden;
    box-shadow: inset 0 1px 2px rgba(15,23,42,0.06);
    border: 1px solid var(--border);
  }
  .progress > div {
    height: 100%; width: var(--p, 0%);
    background: linear-gradient(90deg, #38bdf8, #6366f1);
    transition: width 420ms cubic-bezier(.2,.9,.2,1);
  }

  .step-panel { animation: stepIn 420ms cubic-bezier(.2,.9,.2,1); }
  @keyframes stepIn {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
  .field.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 520px) { .field.two { grid-template-columns: 1fr; } }
  .field-lbl {
    font-size: 11px; font-weight: 900;
    letter-spacing: .09em; text-transform: uppercase; color: var(--slate-500);
  }
  .f-input, .f-area {
    width: 100%; border: 1px solid var(--border);
    background: var(--white); border-radius: var(--radius-sm);
    padding: 10px 12px; font-size: 13.5px; color: var(--slate-900);
    outline: none; box-shadow: var(--shadow-xs);
    transition: border-color .15s, box-shadow .15s;
  }
  .f-area { resize: vertical; min-height: 92px; }
  .f-input::placeholder, .f-area::placeholder { color: var(--slate-400); }
  .f-input:focus, .f-area:focus { border-color: var(--blue); box-shadow: 0 0 0 4px rgba(37,99,235,.10); }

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

  .hint { font-size: 12.5px; color: var(--slate-500); font-weight: 600; margin-top: 6px; }
  .err { border-radius: 14px; border: 1px solid var(--red-mid); background: var(--red-lt); color: var(--red); padding: 10px 12px; font-size: 13px; font-weight: 800; }
  .err-txt { color: var(--red); font-size: 12.5px; font-weight: 800; margin-top: 6px; }

  .strength { margin-top: 10px; display: flex; align-items: center; gap: 10px; }
  .bar {
    flex: 1; height: 10px; background: var(--slate-200);
    border-radius: 999px; overflow: hidden; border: 1px solid var(--border);
  }
  .bar > div { height: 100%; width: var(--w, 0%); transition: width 320ms ease; background: var(--slate-400); }
  .bar.s1 > div { background: #ef4444; }
  .bar.s2 > div { background: #f97316; }
  .bar.s3 > div { background: #eab308; }
  .bar.s4 > div { background: #2563eb; }
  .bar.s5 > div { background: #16a34a; }
  .strength span { font-size: 12.5px; font-weight: 800; color: var(--slate-500); }

  .f-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 10px 0 16px; }
  .f-check { display: inline-flex; align-items: flex-start; gap: 10px; font-size: 13px; color: var(--slate-700); font-weight: 700; line-height: 1.3; }
  .f-check input { width: 16px; height: 16px; margin-top: 2px; accent-color: var(--blue); }

  .link { color: var(--blue); font-weight: 800; font-size: 13px; text-decoration: none; }
  .link:hover { color: #1d4ed8; }

  .btn-row { display: flex; gap: 10px; margin-top: 14px; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    padding: 10px 14px; border-radius: 12px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 13.5px; font-weight: 900;
    cursor: pointer; border: 1px solid transparent;
    transition: transform .14s, box-shadow .14s, background .14s, border-color .14s, color .14s;
    white-space: nowrap;
  }
  .btn:disabled { opacity: 0.55; pointer-events: none; }
  .btn-primary {
    flex: 1; background: var(--blue); color: #fff;
    border-color: rgba(37,99,235,0.55);
    box-shadow: 0 8px 18px rgba(37,99,235,0.22);
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 12px 26px rgba(37,99,235,0.26); background: #1d4ed8; }
  .btn-ghost {
    background: transparent; border-color: var(--border);
    color: var(--slate-700); flex: 1;
  }
  .btn-ghost:hover { background: var(--slate-50); border-color: var(--border-mid); }

  .auth-foot {
    margin-top: 14px; text-align: center;
    font-size: 13px; color: var(--slate-500); font-weight: 700;
  }

  /* ═══════════════════════════════════════════
     CINEMATIC TRANSITION SYSTEM
  ═══════════════════════════════════════════ */

  .morph-overlay {
    position: fixed; inset: 0; z-index: 9999;
    pointer-events: none;
    display: flex; align-items: center; justify-content: center;
  }

  /* Blob expands from click point — this time it reveals light (bg color) */
  .morph-blob {
    position: fixed; border-radius: 50%;
    /* Light bg color for login page reveal */
    background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf2 50%, #f0f4f8 100%);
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

  .morph-logo {
    position: fixed; top: 50%; left: 50%;
    transform: translate(-50%, -50%) scale(0);
    z-index: 9999;
    display: flex; align-items: center; gap: 12px;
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
    background: white;
    border: 1px solid var(--border);
    display: grid; place-items: center;
    box-shadow: 0 20px 60px rgba(15,23,42,0.12);
  }
  .morph-logo-icon svg { width: 28px; height: 28px; color: #2563eb; }
  .morph-logo-text {
    color: #0f172a; font-weight: 900;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 22px; letter-spacing: -0.04em;
  }

  /* Card exit — register cards exit differently (slide up + fade) */
  .auth-card.exiting {
    animation: cardExitUp 700ms cubic-bezier(0.55, 0, 1, 0.45) forwards;
  }
  .auth-side.exiting {
    animation: sideExitRight 620ms cubic-bezier(0.55, 0, 1, 0.45) forwards;
    animation-delay: 80ms;
  }

  @keyframes cardExitUp {
    0%   { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
    50%  { opacity: 0.5; transform: scale(0.97) translateY(12px); filter: blur(2px); }
    100% { opacity: 0; transform: scale(0.93) translateY(28px); filter: blur(5px); }
  }
  @keyframes sideExitRight {
    0%   { opacity: 1; transform: scale(1) translateX(0); filter: blur(0px); }
    100% { opacity: 0; transform: scale(0.95) translateX(20px); filter: blur(3px); }
  }

  .morph-particles {
    position: fixed; inset: 0;
    z-index: 9997; pointer-events: none;
  }

  /* Page enter — staggered reveal */
  @keyframes pageEnter {
    0%   { opacity: 0; transform: translateY(24px) scale(0.97); filter: blur(6px); }
    60%  { opacity: 1; filter: blur(0px); }
    100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0px); }
  }
  .auth-wrap.entering .auth-card {
    animation: pageEnter 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    animation-delay: 0ms;
    opacity: 0;
  }
  .auth-wrap.entering .auth-side {
    animation: pageEnter 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    animation-delay: 120ms;
    opacity: 0;
  }
`;

function spawnParticles(canvas: HTMLCanvasElement, ox: number, oy: number, lightMode = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = lightMode
    ? ['#2563eb', '#6366f1', '#7c3aed', '#38bdf8', '#0ea5e9']
    : ['#38bdf8', '#6366f1', '#a78bfa', '#e0f2fe', '#bfdbfe'];

  const particles = Array.from({ length: 40 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4.5;
    return {
      x: ox, y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 2 + Math.random() * 4.5,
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

const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser, state } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [entering, setEntering] = useState(true);

  const cardRef = useRef<HTMLElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount, touchedFields },
    watch,
    trigger,
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const password = watch('password');

  useEffect(() => {
    const t = setTimeout(() => setEntering(false), 1100);
    return () => clearTimeout(t);
  }, []);

  const onSubmit = async (data: RegisterFormData) => {
    const { confirmPassword, terms, ...registerData } = data;
    const success = await registerUser(registerData);
    if (success) {
      navigate('/login');
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: '' };
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    const levels = [
      { strength: 0, label: '' },
      { strength: 1, label: 'Very Weak' },
      { strength: 2, label: 'Weak' },
      { strength: 3, label: 'Fair' },
      { strength: 4, label: 'Good' },
      { strength: 5, label: 'Strong' },
    ];
    return levels[strength];
  };

  const passwordStrength = getPasswordStrength(password);

  const steps = [
    { name: 'Account', sub: 'Your profile details' },
    { name: 'Company', sub: 'Organization info' },
    { name: 'Security', sub: 'Set credentials & terms' },
  ];

  const sideContent = [
    { kicker: 'Step 1 of 3', title: <>Create your <span>account</span>.</>, lead: 'Set up your identity so we can securely associate activity with your organization.' },
    { kicker: 'Step 2 of 3', title: <>Connect your <span>company</span>.</>, lead: 'Add the basics. You can refine settings later inside your dashboard.' },
    { kicker: 'Step 3 of 3', title: <>Lock in <span>security</span>.</>, lead: 'Choose a strong password and accept the terms to complete onboarding.' },
  ];

  const onNext = async () => {
    const fieldsByStep: Record<number, (keyof RegisterFormData)[]> = {
      0: ['full_name', 'email'],
      1: ['company_name', 'contact_email', 'company_description'],
      2: ['password', 'confirmPassword', 'terms'],
    };
    const ok = await trigger(fieldsByStep[step]);
    if (!ok) return;
    setStep(s => Math.min(s + 1, 2));
  };

  const onBack = () => setStep(s => Math.max(s - 1, 0));

  const goToLogin = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isTransitioning) return;
    setIsTransitioning(true);

    const blob = blobRef.current;
    const logo = logoRef.current;
    const canvas = canvasRef.current;
    const card = cardRef.current;
    const side = sideRef.current;

    const ox = e.clientX;
    const oy = e.clientY;
    const pxPct = (ox / window.innerWidth) * 100;
    const pyPct = (oy / window.innerHeight) * 100;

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

    if (canvas) spawnParticles(canvas, ox, oy, true);

    card?.classList.add('exiting');
    side?.classList.add('exiting');

    await new Promise(r => setTimeout(r, 160));
    blob?.classList.add('expanding');

    await new Promise(r => setTimeout(r, 480));
    logo?.classList.add('visible');

    await new Promise(r => setTimeout(r, 600));
    logo?.classList.replace('visible', 'fade-out');

    await new Promise(r => setTimeout(r, 380));
    navigate('/login');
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
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="morph-logo-text">Leka-App</div>
        </div>

        <div className="auth-page">
          <div className={`auth-wrap ${entering ? 'entering' : ''}`}>

            <section className="auth-card" aria-label="Sign up form" ref={cardRef}>
              <div className="auth-card-hdr">
                <div>
                  <h2 className="auth-card-title">Create account</h2>
                  <div className="auth-card-sub">Step {step + 1} of 3 • {steps[step].name}</div>
                </div>
                <div className="progress" aria-hidden="true">
                  <div style={{ ['--p' as any]: `${((step + 1) / 3) * 100}%` }} />
                </div>
              </div>

              <div className="auth-card-body">
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <div className="step-panel" key={step}>

                    {step === 0 && (
                      <div className="field two">
                        <div>
                          <label className="field-lbl" htmlFor="full_name">Full name</label>
                          <input id="full_name" className="f-input" placeholder="Jane Smith" autoComplete="name" {...register('full_name')} />
                          {errors.full_name?.message && <div className="err-txt">{errors.full_name.message}</div>}
                        </div>
                        <div>
                          <label className="field-lbl" htmlFor="email">Email</label>
                          <input id="email" type="email" className="f-input" placeholder="name@company.com" autoComplete="email" {...register('email')} />
                          {errors.email?.message && <div className="err-txt">{errors.email.message}</div>}
                        </div>
                      </div>
                    )}

                    {step === 1 && (
                      <>
                        <div className="field">
                          <label className="field-lbl" htmlFor="company_name">Company name</label>
                          <input id="company_name" className="f-input" placeholder="Acme Inc." autoComplete="organization" {...register('company_name')} />
                          {errors.company_name?.message && <div className="err-txt">{errors.company_name.message}</div>}
                        </div>
                        <div className="field">
                          <label className="field-lbl" htmlFor="contact_email">Contact email</label>
                          <input id="contact_email" type="email" className="f-input" placeholder="security@acme.com" autoComplete="email" {...register('contact_email')} />
                          <div className="hint">Used for company communications.</div>
                          {errors.contact_email?.message && <div className="err-txt">{errors.contact_email.message}</div>}
                        </div>
                        <div className="field">
                          <label className="field-lbl" htmlFor="company_description">Company description</label>
                          <textarea id="company_description" className="f-area" placeholder="What does your company do? (Optional)" {...register('company_description')} />
                          {errors.company_description?.message && <div className="err-txt">{errors.company_description.message}</div>}
                        </div>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <div className="field two">
                          <div>
                            <label className="field-lbl" htmlFor="password">Password</label>
                            <div className="pw-wrap">
                              <input id="password" type={showPassword ? 'text' : 'password'} className="f-input" placeholder="••••••••" autoComplete="new-password" style={{ paddingRight: 52 }} {...register('password')} />
                              <button type="button" className="pw-btn" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password visibility">
                                {showPassword ? (
                                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.12-.88M9.88 9.88A3 3 0 0115 12" />
                                  </svg>
                                ) : (
                                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                )}
                              </button>
                            </div>
                            {(touchedFields.password || submitCount > 0) && errors.password?.message && (
                              <div className="err-txt">{errors.password.message}</div>
                            )}
                            {passwordStrength.strength > 0 && (
                              <div className="strength">
                                <div className={`bar s${passwordStrength.strength}`} style={{ ['--w' as any]: `${(passwordStrength.strength / 5) * 100}%` }}>
                                  <div />
                                </div>
                                <span>{passwordStrength.label}</span>
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="field-lbl" htmlFor="confirmPassword">Confirm password</label>
                            <div className="pw-wrap">
                              <input id="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} className="f-input" placeholder="••••••••" autoComplete="new-password" style={{ paddingRight: 52 }} {...register('confirmPassword')} />
                              <button type="button" className="pw-btn" onClick={() => setShowConfirmPassword(v => !v)} aria-label="Toggle confirm password visibility">
                                {showConfirmPassword ? (
                                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.12-.88M9.88 9.88A3 3 0 0115 12" />
                                  </svg>
                                ) : (
                                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                )}
                              </button>
                            </div>
                            {(touchedFields.confirmPassword || submitCount > 0) && errors.confirmPassword?.message && (
                              <div className="err-txt">{errors.confirmPassword.message}</div>
                            )}
                          </div>
                        </div>

                        <div className="f-row">
                          <label className="f-check" htmlFor="terms">
                            <input id="terms" type="checkbox" {...register('terms')} />
                            <span>
                              I agree to the <a href="#" className="link">Terms of Service</a> and <a href="#" className="link">Privacy Policy</a>
                            </span>
                          </label>
                        </div>
                        {(touchedFields.terms || submitCount > 0) && errors.terms?.message && (
                          <div className="err-txt">{errors.terms.message}</div>
                        )}
                      </>
                    )}
                  </div>

                  {state.error && <div className="err" style={{ marginTop: 12 }}>{state.error}</div>}

                  <div className="btn-row">
                    {step > 0 && (
                      <button type="button" className="btn btn-ghost" onClick={onBack}>Back</button>
                    )}
                    {step < 2 ? (
                      <button type="button" className="btn btn-primary" onClick={onNext}>Next</button>
                    ) : (
                      <button className="btn btn-primary" type="submit" disabled={isSubmitting || state.isLoading}>
                        {isSubmitting || state.isLoading ? 'Creating…' : 'Create account'}
                      </button>
                    )}
                  </div>

                  <div className="auth-foot">
                    Already have an account?{' '}
                    <Link className="link" to="/login" onClick={goToLogin}>Sign in</Link>
                  </div>
                </form>
              </div>
            </section>

            <aside className="auth-side" ref={sideRef}>
              <div className="auth-brand">
                <div className="auth-logo">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <div className="auth-name">Leka-App</div>
                  <div className="auth-tag">Onboarding</div>
                </div>
              </div>

              <div className="auth-hero">
                <div className="auth-kicker">{sideContent[step].kicker}</div>
                <div className="auth-title">{sideContent[step].title}</div>
                <div className="auth-lead">{sideContent[step].lead}</div>
              </div>

              <div className="auth-steps">
                {steps.map((s, i) => (
                  <div className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`} key={s.name}>
                    <div className="step-dot">
                      {i < step ? (
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : i + 1}
                    </div>
                    <div className="step-meta">
                      <div className="step-name">{s.name}</div>
                      <div className="step-sub">{s.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

          </div>
        </div>
      </div>
    </>
  );
};

export default RegisterForm;