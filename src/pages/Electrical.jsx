import { Suspense } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
    Zap, BatteryCharging, CircuitBoard, Cable, Gauge, ShieldCheck,
    Activity, ArrowRight, ExternalLink, Radio
} from 'lucide-react'
import ElectricalScene from '../components/ElectricalScene'
import ContactForm from '../components/ContactForm'

const SITE_BASE = import.meta.env.BASE_URL || '/'

const stats = [
    { value: '220V', label: 'Delivery standard' },
    { value: '99.98%', label: 'Grid uptime' },
    { value: '12', label: 'Live installations' },
    { value: '<80ms', label: 'Switch response' }
]

const capabilities = [
    {
        icon: CircuitBoard,
        title: 'Circuit Architecture',
        text: 'Full-stack systems wired cleanly: typed contracts, isolated services, and no spaghetti traces between modules.',
        color: '#ffb020'
    },
    {
        icon: Gauge,
        title: 'High-Voltage Performance',
        text: 'Core Web Vitals treated like load ratings. Streamed rendering, edge caching and budgets that never brown out.',
        color: '#22e3ff'
    },
    {
        icon: BatteryCharging,
        title: 'Power Management',
        text: 'Cloud infrastructure with autoscaling and failover reserves, so peak traffic draws from spare capacity, never the mains.',
        color: '#5eead4'
    },
    {
        icon: ShieldCheck,
        title: 'Secure Conductors',
        text: 'Encrypted channels, scoped tokens and hardened auth. Insulated at every layer, grounded against injection.',
        color: '#a78bfa'
    },
    {
        icon: Cable,
        title: 'Connected Devices',
        text: 'APIs, webhooks, MQTT and payment rails. We terminate the interfaces that tie your hardware to your storefront.',
        color: '#fb7185'
    },
    {
        icon: Activity,
        title: 'Live Telemetry',
        text: 'Dashboards that read like a multimeter: current traffic, resistance in the funnel, and faults before they trip.',
        color: '#facc15'
    }
]

const process = [
    { step: '01', title: 'Blueprint', text: 'Schematic, load study and component map before a single line is soldered.' },
    { step: '02', title: 'Assemble', text: 'Design system, front-end and services wired onto a shared bus.' },
    { step: '03', title: 'Energise', text: 'Staging runs, instrumented builds and load tests to full rated capacity.' },
    { step: '04', title: 'Monitor', text: 'Telemetry, alerting and scheduled maintenance keep the circuit live.' }
]

const fadeUp = {
    hidden: { opacity: 0, y: 26 },
    show: { opacity: 1, y: 0 }
}

export default function Electrical() {
    return (
        <motion.div
            className="volt-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{
                position: 'relative',
                minHeight: '100vh',
                background: '#07090c',
                overflow: 'hidden',
                '--bg-dark': '#07090c',
                '--hero-bg': '#07090c',
                '--text-primary': '#eef3f7',
                '--text-secondary': '#8b98a5',
                '--neon-cyan': '#22e3ff',
                '--glass': 'rgba(255,255,255,0.035)',
                '--glass-border': 'rgba(255,255,255,0.09)',
                '--nav-bg': 'rgba(7,9,12,0.92)'
            }}
        >
            {/* engineering grid backdrop */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage:
                        'linear-gradient(rgba(34,227,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(34,227,255,0.07) 1px, transparent 1px)',
                    backgroundSize: '64px 64px',
                    WebkitMaskImage: 'radial-gradient(ellipse 85% 65% at 50% 0%, #000 25%, transparent 78%)',
                    maskImage: 'radial-gradient(ellipse 85% 65% at 50% 0%, #000 25%, transparent 78%)',
                    pointerEvents: 'none'
                }}
            />
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    top: '-18%',
                    right: '-6%',
                    width: 'min(70vw, 720px)',
                    height: 'min(70vw, 720px)',
                    background: 'radial-gradient(circle, rgba(255,176,32,0.16), transparent 62%)',
                    filter: 'blur(24px)',
                    pointerEvents: 'none'
                }}
            />

            {/* ── HERO ─────────────────────────────────────────────── */}
            <div
                className="content-wrapper"
                style={{
                    paddingTop: 'clamp(6.5rem, 13vh, 9rem)',
                    paddingBottom: 'clamp(2rem, 5vw, 3.5rem)',
                    position: 'relative',
                    zIndex: 1
                }}
            >
                <div className="volt-hero">
                    <div>
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.35rem 0.85rem',
                                borderRadius: '999px',
                                border: '1px solid rgba(255,176,32,0.35)',
                                background: 'rgba(255,176,32,0.08)',
                                color: '#ffb020',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                letterSpacing: '0.16em',
                                textTransform: 'uppercase'
                            }}
                        >
                            <Radio size={12} /> Voltage edition · v2
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.05 }}
                            style={{
                                marginTop: '1.25rem',
                                fontSize: 'clamp(2.2rem, 5.4vw, 4.1rem)',
                                lineHeight: 1.03,
                                textTransform: 'none',
                                letterSpacing: '-0.015em'
                            }}
                        >
                            Engineering the <span style={{ color: '#ffb020' }}>current</span> behind the code.
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.12 }}
                            style={{
                                marginTop: '1.25rem',
                                maxWidth: '34rem',
                                color: 'var(--text-secondary)',
                                fontSize: 'clamp(0.98rem, 1.6vw, 1.12rem)',
                                lineHeight: 1.7
                            }}
                        >
                            A second build of the Corvexis site, drawn like a distribution board. Every
                            section is a component on the bus — designed, assembled, energised and
                            monitored. Live 3D circuits, soldered in Three.js.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '2rem' }}
                        >
                            <a
                                href="#volt-contact"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.9rem 1.6rem',
                                    borderRadius: '999px',
                                    background: '#ffb020',
                                    border: '1px solid #ffb020',
                                    color: '#0a0a0a',
                                    fontWeight: 700,
                                    fontSize: '0.86rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.08em',
                                    textDecoration: 'none'
                                }}
                            >
                                Start a build <ArrowRight size={15} />
                            </a>
                            <Link
                                to="/projects"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.9rem 1.6rem',
                                    borderRadius: '999px',
                                    border: '1px solid rgba(34,227,255,0.4)',
                                    color: '#22e3ff',
                                    fontSize: '0.86rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.08em',
                                    textDecoration: 'none'
                                }}
                            >
                                See the work <ExternalLink size={14} />
                            </Link>
                        </motion.div>

                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                                gap: '1rem',
                                marginTop: '2.5rem',
                                borderTop: '1px solid rgba(255,255,255,0.08)',
                                paddingTop: '1.5rem'
                            }}
                        >
                            {stats.map((s) => (
                                <div key={s.label}>
                                    <div style={{ fontFamily: 'Outfit', fontSize: '1.5rem', fontWeight: 700, color: '#ffe6a8' }}>
                                        {s.value}
                                    </div>
                                    <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                                        {s.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 3D stage */}
                    <div
                        style={{
                            position: 'relative',
                            height: 'clamp(320px, 42vw, 540px)',
                            minHeight: '300px'
                        }}
                    >
                        <Suspense fallback={null}>
                            <ElectricalScene />
                        </Suspense>
                        <div
                            style={{
                                position: 'absolute',
                                left: 0,
                                bottom: 0,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.35rem 0.75rem',
                                borderRadius: '8px',
                                border: '1px solid rgba(34,227,255,0.25)',
                                background: 'rgba(7,9,12,0.7)',
                                color: '#22e3ff',
                                fontSize: '0.65rem',
                                letterSpacing: '0.14em',
                                textTransform: 'uppercase'
                            }}
                        >
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22e3ff', boxShadow: '0 0 10px #22e3ff' }} />
                            Live circuit · 240V
                        </div>
                    </div>
                </div>
            </div>

            {/* ── CAPABILITIES ─────────────────────────────────────── */}
            <div className="content-wrapper" style={{ paddingTop: 'clamp(2.5rem, 6vw, 4.5rem)', paddingBottom: 'clamp(2.5rem, 6vw, 4.5rem)', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.4rem)', textTransform: 'none', letterSpacing: '-0.01em' }}>
                        Rated for production
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '30rem' }}>
                        Six load-bearing capabilities, each specced like a component on the board.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: '1.1rem' }}>
                    {capabilities.map((c, i) => {
                        const Icon = c.icon
                        return (
                            <motion.div
                                key={c.title}
                                className="volt-card"
                                variants={fadeUp}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{ duration: 0.45, delay: i * 0.05 }}
                                style={{
                                    padding: '1.5rem',
                                    borderRadius: '16px',
                                    border: '1px solid var(--glass-border)',
                                    background: 'linear-gradient(160deg, rgba(255,255,255,0.045), rgba(255,255,255,0.01))',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                            >
                                <div
                                    style={{
                                        width: 42,
                                        height: 42,
                                        borderRadius: '12px',
                                        display: 'grid',
                                        placeItems: 'center',
                                        border: `1px solid ${c.color}55`,
                                        background: `${c.color}14`,
                                        color: c.color,
                                        marginBottom: '1rem'
                                    }}
                                >
                                    <Icon size={20} />
                                </div>
                                <h3 style={{ fontSize: '1rem', textTransform: 'none', letterSpacing: 0, marginBottom: '0.5rem' }}>{c.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.87rem', lineHeight: 1.65 }}>{c.text}</p>
                            </motion.div>
                        )
                    })}
                </div>
            </div>

            {/* ── PROCESS ──────────────────────────────────────────── */}
            <div className="content-wrapper" style={{ paddingTop: 'clamp(2rem, 5vw, 3.5rem)', paddingBottom: 'clamp(2rem, 5vw, 3.5rem)', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                    {process.map((p, i) => (
                        <motion.div
                            key={p.step}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.45, delay: i * 0.07 }}
                            style={{ borderTop: '1px solid rgba(255,176,32,0.35)', paddingTop: '1rem' }}
                        >
                            <div style={{ fontFamily: 'Outfit', fontSize: '0.8rem', letterSpacing: '0.2em', color: '#ffb020' }}>{p.step}</div>
                            <h3 style={{ fontSize: '1.05rem', textTransform: 'none', letterSpacing: 0, margin: '0.4rem 0' }}>{p.title}</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>{p.text}</p>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* ── FEATURED ELECTRICAL BUILD ─────────────────────────── */}
            <div className="content-wrapper" style={{ paddingTop: 'clamp(1.5rem, 4vw, 2.5rem)', paddingBottom: 'clamp(3rem, 6vw, 4.5rem)', position: 'relative', zIndex: 1 }}>
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                        gap: '1.5rem',
                        alignItems: 'center',
                        padding: 'clamp(1.5rem, 4vw, 2.5rem)',
                        borderRadius: '22px',
                        border: '1px solid rgba(255,176,32,0.25)',
                        background: 'linear-gradient(120deg, rgba(255,176,32,0.10), rgba(34,227,255,0.05) 60%, transparent)'
                    }}
                >
                    <div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#ffb020', fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700 }}>
                            <Zap size={13} /> Live installation
                        </div>
                        <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', margin: '0.6rem 0', textTransform: 'none', letterSpacing: '-0.01em' }}>
                            LIFMENT Electrical
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, maxWidth: '38rem' }}>
                            A real-time 3D product showcase for solar, inverter and lithium storage
                            hardware — orbit, x-ray, explode and annotate each assembly in the browser.
                        </p>
                        <a
                            href={`${SITE_BASE}sites/lifment/index.html`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                marginTop: '1.25rem',
                                padding: '0.75rem 1.4rem',
                                borderRadius: '999px',
                                border: '1px solid #ffb020',
                                color: '#ffb020',
                                textDecoration: 'none',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em'
                            }}
                        >
                            Open the 3D build <ExternalLink size={14} />
                        </a>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
                        {[
                            { icon: BatteryCharging, label: 'Lithium storage' },
                            { icon: Zap, label: 'PV arrays' },
                            { icon: CircuitBoard, label: 'Distribution' },
                            { icon: Gauge, label: 'Load study' }
                        ].map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.6rem',
                                    padding: '0.9rem 1rem',
                                    borderRadius: '12px',
                                    border: '1px solid var(--glass-border)',
                                    background: 'rgba(7,9,12,0.55)',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.8rem'
                                }}
                            >
                                <Icon size={16} color="#22e3ff" />
                                {label}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* ── CONTACT ──────────────────────────────────────────── */}
            <div id="volt-contact" className="content-wrapper" style={{ paddingTop: 'clamp(1rem, 3vw, 2rem)', paddingBottom: 'clamp(4rem, 8vw, 6rem)', position: 'relative', zIndex: 1 }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.8rem)', textTransform: 'none', letterSpacing: '-0.01em' }}>
                        Draw up the circuit
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.6rem', fontSize: '0.95rem' }}>
                        Tell us the load. We return the schematic.
                    </p>
                </div>
                <ContactForm />
            </div>
        </motion.div>
    )
}
