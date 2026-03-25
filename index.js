require('dotenv').config();
const express  = require('express');
const session  = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const mongoose = require('mongoose');

const app = express();

// ══════════════════════════════════════════
//  MONGO
// ══════════════════════════════════════════
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB conectado'))
  .catch(err => console.error('❌ Mongo error:', err));

const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
  discordId:    String,
  username:     String,
  avatar:       String,
  nombres:      String,
  apellidos:    String,
  nacionalidad: String,
  sexo:         String,
  roblox:       String,
  cedula:       String,
  verificado:   { type: Boolean, default: false },
  fechaRegistro:{ type: Date, default: Date.now }
}));

// ══════════════════════════════════════════
//  MIDDLEWARE
// ══════════════════════════════════════════
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

// ══════════════════════════════════════════
//  PASSPORT
// ══════════════════════════════════════════
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(new DiscordStrategy({
  clientID:     process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  callbackURL:  process.env.REDIRECT_URI || 'http://localhost:3000/callback',
  scope: ['identify']
}, (accessToken, refreshToken, profile, done) => done(null, profile)));

function generarCedula() {
  return Math.floor(100000000 + Math.random() * 900000000).toString();
}
function checkAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/');
}

// ══════════════════════════════════════════
//  CSS COMPARTIDO
// ══════════════════════════════════════════
const CSS_BASE = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --oro:       #C9A84C;
    --oro-claro: #E8CC80;
    --oro-oscuro:#7A6230;
    --tinta:     #080807;
    --papel:     #F2EDE0;
    --papel2:    #DDD5BF;
    --humo:      #131310;
    --verde-col: #007A33;
    --azul-col:  #003087;
    --rojo-col:  #CE1126;
    --texto-muted: #665F48;
    --input-bg:  #0E0E0B;
    --borde:     rgba(201,168,76,0.28);
  }

  html, body {
    min-height: 100vh;
    background: var(--tinta);
    color: var(--papel);
    font-family: 'DM Mono', monospace;
    overflow-x: hidden;
  }

  /* Grain */
  body::after {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 9000;
    opacity: 0.5;
  }

  @keyframes fadeUp   { from { opacity:0; transform: translateY(18px); } to { opacity:1; transform: translateY(0); } }
  @keyframes fadeDown { from { opacity:0; transform: translateY(-10px);} to { opacity:1; transform: translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes spin     { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes pulse    { 0%,100% { opacity:0.6; } 50% { opacity:1; } }
`;

// ══════════════════════════════════════════
//  PÁGINA PRINCIPAL
// ══════════════════════════════════════════
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>El Dorado RP — Sistema de Identidad</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Mono:wght@300;400;500&display=swap" rel="stylesheet"/>
  <style>
    ${CSS_BASE}

    html, body {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    /* ── Franja tricolor superior ── */
    .tricolor {
      height: 5px;
      background: linear-gradient(90deg,
        var(--amarillo, #FCD116) 0%, var(--amarillo, #FCD116) 33.3%,
        var(--azul-col) 33.3%, var(--azul-col) 66.6%,
        var(--rojo-col) 66.6%, var(--rojo-col) 100%
      );
      animation: fadeIn 0.5s ease both;
    }

    /* ── Navbar ── */
    nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 52px;
      border-bottom: 1px solid rgba(201,168,76,0.15);
      animation: fadeDown 0.7s ease 0.1s both;
    }
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .nav-brand-icon {
      width: 36px; height: 36px;
    }
    .nav-brand-text {
      line-height: 1.2;
    }
    .nav-title {
      font-family: 'Playfair Display', serif;
      font-size: 16px;
      font-weight: 700;
      color: var(--oro-claro);
      letter-spacing: 0.04em;
    }
    .nav-sub {
      font-size: 8px;
      letter-spacing: 0.3em;
      color: var(--texto-muted);
      text-transform: uppercase;
    }
    .nav-badge {
      font-size: 9px;
      letter-spacing: 0.25em;
      color: var(--oro);
      text-transform: uppercase;
      border: 1px solid var(--borde);
      padding: 5px 12px;
    }

    /* ── Hero ── */
    .hero {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 60px 24px;
      position: relative;
    }

    /* Mapa decorativo de fondo */
    .hero-bg {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse 70% 60% at 50% 50%, rgba(201,168,76,0.04) 0%, transparent 70%),
        radial-gradient(ellipse 40% 40% at 20% 80%, rgba(0,48,135,0.08) 0%, transparent 60%),
        radial-gradient(ellipse 40% 40% at 80% 20%, rgba(206,17,38,0.06) 0%, transparent 60%);
      pointer-events: none;
    }

    .sello-wrap {
      margin-bottom: 36px;
      opacity: 0;
      animation: selloAppear 1.2s ease 0.4s forwards;
    }
    @keyframes selloAppear {
      0%   { opacity:0; transform: scale(0.6) rotate(-20deg); }
      65%  { opacity:1; transform: scale(1.06) rotate(3deg); }
      100% { opacity:1; transform: scale(1) rotate(0deg); }
    }

    .eyebrow {
      font-size: 9px;
      letter-spacing: 0.45em;
      color: var(--oro);
      text-transform: uppercase;
      margin-bottom: 18px;
      opacity: 0;
      animation: fadeUp 0.7s ease 0.8s both;
    }

    h1 {
      font-family: 'Playfair Display', serif;
      font-size: clamp(44px, 9vw, 96px);
      font-weight: 400;
      line-height: 1.0;
      color: var(--papel);
      margin-bottom: 10px;
      opacity: 0;
      animation: fadeUp 0.7s ease 1s both;
    }
    h1 .gold { color: var(--oro-claro); font-style: italic; }
    h1 .city {
      display: block;
      font-size: clamp(14px, 2vw, 20px);
      font-weight: 400;
      letter-spacing: 0.3em;
      color: var(--texto-muted);
      text-transform: uppercase;
      margin-top: 10px;
    }

    .hero-desc {
      font-size: 11px;
      letter-spacing: 0.1em;
      color: var(--texto-muted);
      max-width: 400px;
      line-height: 1.9;
      margin: 24px 0 48px;
      opacity: 0;
      animation: fadeUp 0.7s ease 1.15s both;
    }

    /* Botón login */
    .btn-discord {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 15px 44px;
      border: 1px solid var(--oro);
      color: var(--oro-claro);
      font-family: 'DM Mono', monospace;
      font-size: 11px;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      text-decoration: none;
      position: relative;
      overflow: hidden;
      transition: color 0.3s;
      opacity: 0;
      animation: fadeUp 0.7s ease 1.3s both;
    }
    .btn-discord::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--oro);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.35s cubic-bezier(0.4,0,0.2,1);
    }
    .btn-discord:hover::before { transform: scaleX(1); }
    .btn-discord:hover { color: #080807; }
    .btn-discord > * { position: relative; z-index: 1; }

    /* Líneas verticales laterales */
    .deco-v {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 1px;
      height: 200px;
      opacity: 0;
      animation: fadeIn 1s ease 1.5s both;
    }
    .deco-v::before {
      content: '';
      display: block;
      width: 100%;
      height: 100%;
      background: linear-gradient(to bottom, transparent, var(--oro-oscuro), transparent);
    }
    .deco-v.l { left: 52px; }
    .deco-v.r { right: 52px; }
    .deco-v span {
      position: absolute;
      left: 50%;
      transform: translateX(-50%) rotate(90deg);
      font-size: 8px;
      letter-spacing: 0.3em;
      color: var(--oro-oscuro);
      white-space: nowrap;
      top: 50%;
      margin-top: -4px;
    }

    /* ── Footer ── */
    footer {
      padding: 18px 52px;
      border-top: 1px solid rgba(201,168,76,0.1);
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      letter-spacing: 0.2em;
      color: var(--texto-muted);
      text-transform: uppercase;
      opacity: 0;
      animation: fadeIn 0.7s ease 1.7s both;
    }
  </style>
</head>
<body>

  <div class="tricolor"></div>

  <nav>
    <div class="nav-brand">
      <!-- Logo SVG inline -->
      <svg class="nav-brand-icon" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="16" stroke="#C9A84C" stroke-width="0.8"/>
        <circle cx="18" cy="18" r="11" stroke="#C9A84C" stroke-width="0.5" opacity="0.5"/>
        <path d="M18 8L20 14H26L21.5 17.5L23.5 23.5L18 20L12.5 23.5L14.5 17.5L10 14H16Z"
          stroke="#C9A84C" stroke-width="0.8" fill="none" stroke-linejoin="round"/>
      </svg>
      <div class="nav-brand-text">
        <div class="nav-title">El Dorado RP</div>
        <div class="nav-sub">Bogotá · Colombia 🇨🇴</div>
      </div>
    </div>
    <div class="nav-badge">Sistema de Identidad</div>
  </nav>

  <section class="hero">
    <div class="hero-bg"></div>
    <div class="deco-v l"><span>El Dorado · 2024</span></div>
    <div class="deco-v r"><span>Bogotá · Colombia</span></div>

    <!-- Sello -->
    <div class="sello-wrap">
      <svg width="110" height="110" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Anillo exterior giratorio -->
        <circle cx="55" cy="55" r="52" stroke="#C9A84C" stroke-width="0.7" stroke-dasharray="5 3"
          style="transform-origin:55px 55px; animation: spin 40s linear infinite;"/>
        <!-- Anillos internos -->
        <circle cx="55" cy="55" r="44" stroke="#C9A84C" stroke-width="0.4" opacity="0.4"/>
        <circle cx="55" cy="55" r="36" stroke="#C9A84C" stroke-width="0.9"/>
        <!-- Escudo simplificado -->
        <path d="M55 26 L58 40H72 L62 48L65 62L55 54L45 62L48 48L38 40H52Z"
          stroke="#C9A84C" stroke-width="0.8" fill="none" stroke-linejoin="round"/>
        <!-- Punto central -->
        <circle cx="55" cy="55" r="2.5" fill="#C9A84C"/>
        <!-- Texto circular -->
        <path id="arc" d="M 55,55 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="none"/>
        <text font-size="6.5" fill="#C9A84C" font-family="DM Mono, monospace" letter-spacing="3.5" opacity="0.7">
          <textPath href="#arc" startOffset="5%">EL DORADO RP · BOGOTÁ · COLOMBIA ·</textPath>
        </text>
      </svg>
    </div>

    <div class="eyebrow">Sistema Nacional de Identidad</div>

    <h1>
      <span class="gold">El Dorado</span> RP
      <span class="city">Bogotá, Colombia</span>
    </h1>

    <p class="hero-desc">
      Accede al registro oficial de cédulas de ciudadanía.<br/>
      Autentica tu identidad con Discord para continuar.
    </p>

    <a href="/login" class="btn-discord">
      <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
        <path d="M7.5 2.5C7.5 1.4 8.4 0.5 9.5 0.5C10.6 0.5 11.5 1.4 11.5 2.5C11.5 3.6 10.6 4.5 9.5 4.5C8.4 4.5 7.5 3.6 7.5 2.5Z" stroke="currentColor" stroke-width="1"/>
        <path d="M5 13C5 10.8 7 9 9.5 9C12 9 14 10.8 14 13" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
        <path d="M1 7H5M2.5 5L1 7L2.5 9" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      Acceder con Discord
    </a>
  </section>

  <footer>
    <span>© El Dorado RP — Bogotá, Colombia</span>
    <span>Sistema Oficial · No falsificar documentos</span>
  </footer>

</body>
</html>`);
});

// ══════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════
app.get('/login', passport.authenticate('discord'));
app.get('/callback', passport.authenticate('discord', { failureRedirect: '/' }), (req, res) => {
  res.redirect('/dashboard');
});

// ══════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════
app.get('/dashboard', checkAuth, async (req, res) => {
  const user   = await User.findOne({ discordId: req.user.id });
  const avatar = `https://cdn.discordapp.com/avatars/${req.user.id}/${req.user.avatar}.png`;

  // ── CÉDULA YA REGISTRADA ──
  if (user) {
    const fecha = user.fechaRegistro
      ? new Date(user.fechaRegistro).toLocaleDateString('es-CO', { year:'numeric', month:'long', day:'numeric' })
      : '—';

    return res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Mi Cédula — El Dorado RP</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Mono:wght@300;400;500&display=swap" rel="stylesheet"/>
  <style>
    ${CSS_BASE}
    html, body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
    }

    .tricolor {
      position: fixed; top:0; left:0; right:0; height:4px; z-index:100;
      background: linear-gradient(90deg,
        #FCD116 0%, #FCD116 33.3%,
        var(--azul-col) 33.3%, var(--azul-col) 66.6%,
        var(--rojo-col) 66.6%, var(--rojo-col) 100%
      );
    }

    .page-tag {
      margin-top: 20px;
      font-size: 9px;
      letter-spacing: 0.4em;
      color: var(--oro);
      text-transform: uppercase;
      margin-bottom: 28px;
      opacity: 0;
      animation: fadeUp 0.5s ease 0.1s both;
    }

    /* ── TARJETA CÉDULA ── */
    .cedula {
      width: 100%;
      max-width: 540px;
      background: #0D0D0A;
      border: 1px solid rgba(201,168,76,0.3);
      position: relative;
      opacity: 0;
      animation: fadeUp 0.8s ease 0.25s both;
      box-shadow:
        0 0 0 1px rgba(201,168,76,0.06),
        0 40px 100px rgba(0,0,0,0.7),
        inset 0 1px 0 rgba(201,168,76,0.12);
    }

    /* Barra tricolor en top */
    .cedula-tricolor {
      height: 4px;
      background: linear-gradient(90deg,
        #FCD116 0%, #FCD116 33.3%,
        var(--azul-col) 33.3%, var(--azul-col) 66.6%,
        var(--rojo-col) 66.6%, var(--rojo-col) 100%
      );
    }

    .cedula-header {
      padding: 18px 26px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(201,168,76,0.12);
    }
    .cedula-logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .cedula-texto-header {
      font-size: 8.5px;
      letter-spacing: 0.18em;
      color: var(--oro);
      text-transform: uppercase;
      line-height: 2;
    }
    .cedula-texto-header strong {
      display: block;
      font-size: 12px;
      letter-spacing: 0.08em;
      color: var(--papel);
      font-weight: 500;
    }
    .cedula-tipo {
      font-size: 8px;
      letter-spacing: 0.3em;
      color: var(--texto-muted);
      text-transform: uppercase;
      text-align: right;
    }
    .cedula-tipo span {
      display: block;
      font-size: 11px;
      color: var(--oro);
      letter-spacing: 0.15em;
      margin-top: 2px;
    }

    /* Body principal */
    .cedula-body {
      padding: 22px 26px 18px;
      display: grid;
      grid-template-columns: 92px 1fr;
      gap: 0 22px;
    }
    .cedula-foto {
      grid-row: span 4;
      width: 92px;
      height: 115px;
      object-fit: cover;
      object-position: top;
      border: 1px solid rgba(201,168,76,0.35);
      filter: sepia(15%) contrast(1.05);
    }

    .field { margin-bottom: 12px; }
    .field-label {
      font-size: 7.5px;
      letter-spacing: 0.32em;
      color: var(--oro-oscuro);
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .field-value {
      font-family: 'Playfair Display', serif;
      font-size: 16px;
      font-weight: 600;
      color: var(--papel);
      letter-spacing: 0.03em;
      line-height: 1.2;
    }
    .field-value.mono {
      font-family: 'DM Mono', monospace;
      font-size: 13px;
      color: var(--oro-claro);
    }

    /* Meta row */
    .cedula-meta {
      padding: 0 26px 18px;
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 14px;
      border-bottom: 1px solid rgba(201,168,76,0.1);
    }

    /* Número CC */
    .cedula-cc {
      padding: 14px 26px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .cc-label {
      font-size: 8px;
      letter-spacing: 0.28em;
      color: var(--oro-oscuro);
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .cc-number {
      font-family: 'DM Mono', monospace;
      font-size: 24px;
      font-weight: 500;
      letter-spacing: 0.18em;
      color: var(--oro-claro);
    }

    /* Estado verificación */
    .verificado-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border: 1px solid ${user.verificado ? 'rgba(46,204,113,0.4)' : 'rgba(243,156,18,0.4)'};
      color: ${user.verificado ? '#2ecc71' : '#f39c12'};
      font-size: 8px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
    }

    /* Barcode decorativo */
    .cedula-barcode {
      padding: 10px 26px;
      background: rgba(201,168,76,0.02);
      border-top: 1px solid rgba(201,168,76,0.06);
      display: flex;
      align-items: center;
      gap: 2px;
    }

    /* Fecha */
    .cedula-footer-row {
      padding: 10px 26px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(201,168,76,0.08);
      font-size: 8px;
      letter-spacing: 0.2em;
      color: var(--texto-muted);
    }

    /* Acciones */
    .actions {
      margin-top: 22px;
      display: flex;
      gap: 10px;
      opacity: 0;
      animation: fadeUp 0.5s ease 0.7s both;
    }
    .btn {
      padding: 10px 26px;
      font-family: 'DM Mono', monospace;
      font-size: 9.5px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      border: none;
      transition: all 0.22s;
    }
    .btn-gold {
      background: transparent;
      border: 1px solid var(--oro);
      color: var(--oro);
    }
    .btn-gold:hover { background: rgba(201,168,76,0.1); }
    .btn-muted {
      background: transparent;
      border: 1px solid rgba(255,255,255,0.08);
      color: var(--texto-muted);
    }
    .btn-muted:hover { border-color: rgba(255,255,255,0.2); color: var(--papel); }
  </style>
</head>
<body>
  <div class="tricolor"></div>

  <div class="page-tag">Documento de identidad oficial</div>

  <div class="cedula">
    <div class="cedula-tricolor"></div>

    <div class="cedula-header">
      <div class="cedula-logo">
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
          <circle cx="19" cy="19" r="17" stroke="#C9A84C" stroke-width="0.7" stroke-dasharray="3 2"/>
          <circle cx="19" cy="19" r="12" stroke="#C9A84C" stroke-width="0.5" opacity="0.5"/>
          <path d="M19 9L21 15H27L22.5 18.5L24.5 24.5L19 21L13.5 24.5L15.5 18.5L11 15H17Z"
            stroke="#C9A84C" stroke-width="0.8" fill="none" stroke-linejoin="round"/>
        </svg>
        <div class="cedula-texto-header">
          El Dorado RP
          <strong>República de Bogotá</strong>
          Cédula de Ciudadanía
        </div>
      </div>
      <div class="cedula-tipo">
        Estado
        <span>
          <span class="verificado-badge">
            ${user.verificado ? '✓ Verificado' : '⏳ Pendiente'}
          </span>
        </span>
      </div>
    </div>

    <div class="cedula-body">
      <img class="cedula-foto" src="${user.avatar}" alt="Foto del ciudadano"/>

      <div>
        <div class="field">
          <div class="field-label">Apellidos</div>
          <div class="field-value">${user.apellidos?.toUpperCase()}</div>
        </div>
        <div class="field">
          <div class="field-label">Nombres</div>
          <div class="field-value">${user.nombres}</div>
        </div>
        <div class="field">
          <div class="field-label">Discord</div>
          <div class="field-value mono">@${user.username}</div>
        </div>
      </div>
    </div>

    <div class="cedula-meta">
      <div class="field">
        <div class="field-label">Nacionalidad</div>
        <div class="field-value" style="font-size:14px">${user.nacionalidad}</div>
      </div>
      <div class="field">
        <div class="field-label">Sexo</div>
        <div class="field-value" style="font-size:14px">${user.sexo}</div>
      </div>
      <div class="field">
        <div class="field-label">Roblox</div>
        <div class="field-value mono" style="font-size:12px">${user.roblox}</div>
      </div>
    </div>

    <div class="cedula-cc">
      <div>
        <div class="cc-label">Número de Cédula</div>
        <div class="cc-number">${user.cedula?.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3')}</div>
      </div>
      <!-- QR decorativo -->
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none" opacity="0.5">
        <rect x="1" y="1" width="18" height="18" stroke="#C9A84C" stroke-width="1"/>
        <rect x="4" y="4" width="12" height="12" fill="#C9A84C" opacity="0.2"/>
        <rect x="6" y="6" width="8" height="8" fill="#C9A84C" opacity="0.4"/>
        <rect x="33" y="1" width="18" height="18" stroke="#C9A84C" stroke-width="1"/>
        <rect x="36" y="4" width="12" height="12" fill="#C9A84C" opacity="0.2"/>
        <rect x="38" y="6" width="8" height="8" fill="#C9A84C" opacity="0.4"/>
        <rect x="1" y="33" width="18" height="18" stroke="#C9A84C" stroke-width="1"/>
        <rect x="4" y="36" width="12" height="12" fill="#C9A84C" opacity="0.2"/>
        <rect x="6" y="38" width="8" height="8" fill="#C9A84C" opacity="0.4"/>
        <rect x="33" y="33" width="4" height="4" fill="#C9A84C" opacity="0.5"/>
        <rect x="39" y="33" width="4" height="4" fill="#C9A84C" opacity="0.5"/>
        <rect x="45" y="33" width="6" height="4" fill="#C9A84C" opacity="0.3"/>
        <rect x="33" y="39" width="4" height="4" fill="#C9A84C" opacity="0.5"/>
        <rect x="33" y="45" width="4" height="6" fill="#C9A84C" opacity="0.5"/>
        <rect x="39" y="39" width="12" height="4" fill="#C9A84C" opacity="0.25"/>
        <rect x="43" y="45" width="8" height="6" fill="#C9A84C" opacity="0.25"/>
      </svg>
    </div>

    <div class="cedula-barcode">
      ${Array.from({length: 72}, (_, i) => {
        const heights = [8,14,10,20,12,18,8,16,10,22,14,9,11,17,13,19,7,15];
        const h = heights[i % heights.length];
        const w = i % 4 === 0 ? 2 : 1;
        return `<div style="background:rgba(201,168,76,0.28);width:${w}px;height:${h}px;flex-shrink:0;"></div>`;
      }).join('')}
    </div>

    <div class="cedula-footer-row">
      <span>Emitido: ${fecha}</span>
      <span>El Dorado RP · Bogotá, Colombia 🇨🇴</span>
    </div>
  </div>

  <div class="actions">
    <a href="/logout" class="btn btn-muted">Cerrar Sesión</a>
  </div>

</body>
</html>`);
  }

  // ── FORMULARIO DE REGISTRO ──
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Registro — El Dorado RP</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,300;0,600;1,400&family=DM+Mono:wght@300;400;500&display=swap" rel="stylesheet"/>
  <style>
    ${CSS_BASE}
    html, body {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 50px 20px;
    }

    .tricolor {
      position: fixed; top:0; left:0; right:0; height:4px; z-index:100;
      background: linear-gradient(90deg,
        #FCD116 0%,#FCD116 33.3%,
        var(--azul-col) 33.3%,var(--azul-col) 66.6%,
        var(--rojo-col) 66.6%,var(--rojo-col) 100%
      );
    }

    .form-wrap {
      width: 100%;
      max-width: 480px;
      padding-top: 20px;
    }

    .form-profile {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 30px;
      padding-bottom: 22px;
      border-bottom: 1px solid rgba(201,168,76,0.18);
      opacity: 0;
      animation: fadeUp 0.5s ease 0.1s both;
    }
    .form-avatar {
      width: 50px; height: 50px;
      border-radius: 50%;
      border: 1px solid rgba(201,168,76,0.4);
      filter: sepia(10%);
    }
    .form-profile-tag { font-size: 8px; letter-spacing: 0.3em; color: var(--oro); text-transform: uppercase; margin-bottom: 3px; }
    .form-profile-name {
      font-family: 'Playfair Display', serif;
      font-size: 18px;
      color: var(--papel);
    }

    .form-heading {
      opacity: 0;
      animation: fadeUp 0.5s ease 0.2s both;
      margin-bottom: 30px;
    }
    h2 {
      font-family: 'Playfair Display', serif;
      font-size: 30px;
      font-weight: 300;
      color: var(--papel);
      line-height: 1.15;
      margin-bottom: 6px;
    }
    h2 em { font-style: italic; color: var(--oro-claro); }
    .form-sub {
      font-size: 9px;
      letter-spacing: 0.22em;
      color: var(--texto-muted);
      text-transform: uppercase;
    }

    /* Campos */
    .row2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 14px;
      opacity: 0;
      animation: fadeUp 0.5s ease var(--delay, 0.3s) both;
    }
    .row1 {
      margin-bottom: 14px;
      opacity: 0;
      animation: fadeUp 0.5s ease var(--delay, 0.3s) both;
    }
    .field { display: flex; flex-direction: column; gap: 5px; }
    label {
      font-size: 7.5px;
      letter-spacing: 0.3em;
      color: var(--oro-oscuro);
      text-transform: uppercase;
    }
    input, select {
      background: var(--input-bg);
      border: 1px solid var(--borde);
      color: var(--papel);
      font-family: 'DM Mono', monospace;
      font-size: 13px;
      padding: 11px 13px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      -webkit-appearance: none;
      appearance: none;
      border-radius: 0;
    }
    input::placeholder { color: rgba(242,237,224,0.18); }
    input:focus, select:focus {
      border-color: var(--oro);
      box-shadow: 0 0 0 3px rgba(201,168,76,0.07);
    }
    select option { background: #111108; }

    /* Botón */
    .btn-wrap {
      margin-top: 26px;
      opacity: 0;
      animation: fadeUp 0.5s ease 0.65s both;
    }
    .btn-submit {
      width: 100%;
      padding: 14px;
      background: transparent;
      border: 1px solid var(--oro);
      color: var(--oro-claro);
      font-family: 'DM Mono', monospace;
      font-size: 10px;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: color 0.3s;
    }
    .btn-submit::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--oro);
      transform: translateY(100%);
      transition: transform 0.32s cubic-bezier(0.4,0,0.2,1);
    }
    .btn-submit:hover::before { transform: translateY(0); }
    .btn-submit:hover { color: var(--tinta); }
    .btn-submit span { position: relative; z-index:1; }

    .nota {
      margin-top: 14px;
      font-size: 8.5px;
      letter-spacing: 0.15em;
      color: var(--texto-muted);
      text-align: center;
      opacity: 0;
      animation: fadeIn 0.5s ease 0.8s both;
    }
  </style>
</head>
<body>
  <div class="tricolor"></div>

  <div class="form-wrap">
    <div class="form-profile">
      <img class="form-avatar" src="${avatar}" alt="avatar"/>
      <div>
        <div class="form-profile-tag">Autenticado como</div>
        <div class="form-profile-name">@${req.user.username}</div>
      </div>
    </div>

    <div class="form-heading">
      <h2>Registro de <em>Identidad</em></h2>
      <p class="form-sub">Complete los datos para emitir su cédula oficial</p>
    </div>

    <form action="/crear" method="POST" autocomplete="off">
      <div class="row2" style="--delay:0.3s">
        <div class="field">
          <label for="nombres">Nombres</label>
          <input id="nombres" name="nombres" type="text" placeholder="Juan Carlos" required/>
        </div>
        <div class="field">
          <label for="apellidos">Apellidos</label>
          <input id="apellidos" name="apellidos" type="text" placeholder="García López" required/>
        </div>
      </div>

      <div class="row2" style="--delay:0.38s">
        <div class="field">
          <label for="nacionalidad">Nacionalidad</label>
          <input id="nacionalidad" name="nacionalidad" type="text" placeholder="Colombiano" required/>
        </div>
        <div class="field">
          <label for="sexo">Sexo</label>
          <select id="sexo" name="sexo" required>
            <option value="" disabled selected>— Seleccionar</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Otro">Otro</option>
          </select>
        </div>
      </div>

      <div class="row1" style="--delay:0.46s">
        <div class="field">
          <label for="roblox">Usuario de Roblox</label>
          <input id="roblox" name="roblox" type="text" placeholder="ej. gamer_bogota" required/>
        </div>
      </div>

      <div class="btn-wrap">
        <button type="submit" class="btn-submit"><span>Emitir Cédula Oficial</span></button>
      </div>
    </form>

    <p class="nota">Documento oficial de El Dorado RP · Bogotá, Colombia 🇨🇴 · No falsificar</p>
  </div>
</body>
</html>`);
});

// ══════════════════════════════════════════
//  CREAR CÉDULA
// ══════════════════════════════════════════
app.post('/crear', checkAuth, async (req, res) => {
  const existente = await User.findOne({ discordId: req.user.id });
  if (existente) return res.redirect('/dashboard');

  const { nombres, apellidos, nacionalidad, sexo, roblox } = req.body;
  const cedula = generarCedula();
  const avatar = `https://cdn.discordapp.com/avatars/${req.user.id}/${req.user.avatar}.png`;

  await User.create({
    discordId: req.user.id,
    username:  req.user.username,
    avatar,
    nombres,
    apellidos,
    nacionalidad,
    sexo,
    roblox,
    cedula,
    verificado: false
  });

  res.redirect('/dashboard');
});

// ══════════════════════════════════════════
//  LOGOUT
// ══════════════════════════════════════════
app.get('/logout', (req, res) => {
  req.logout(() => res.redirect('/'));
});

app.listen(3000, () => console.log('🚀 Servidor en http://localhost:3000'));
