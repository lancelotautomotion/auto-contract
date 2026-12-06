import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArrowRight, CalendarClock, Clock, Mail } from 'lucide-react';
import PublicShell from '@/components/public/PublicShell';
import { Stagger, StaggerItem, Reveal } from '@/components/public/Reveal';
import ContactForm from './ContactForm';
import './contact.css';

export const metadata: Metadata = {
  title: 'Contact',
  description: "Une question ? Écrivez-nous, réponse sous 24h ouvrées — contact@kordia.fr.",
};

export default function ContactPage() {
  return (
    <PublicShell>

        {/* ── Hero ── */}
        <section className="ct-hero">
          <div className="kp-wrap ct-hero-inner">
            <p className="kp-eyebrow is-v kp-in" style={{ ['--i' as string]: 0 }}>Contact</p>
            <h1 className="kp-display kp-in" style={{ ['--i' as string]: 1 }}>
              Une question&nbsp;? <span className="kp-v">On est là.</span>
            </h1>
            <p className="kp-lead ct-hero-sub kp-in" style={{ ['--i' as string]: 2 }}>
              Support, commercial, démo ou simple bonjour — écrivez-nous.
              Réponse sous <strong>24h ouvrées</strong>, par un humain.
            </p>
          </div>
        </section>

        {/* ── Content ── */}
        <section className="ct-section">
          <div className="kp-wrap ct-inner">

            {/* ── Info cards (left) ── */}
            <Stagger as="div" className="ct-info">
              <StaggerItem className="ct-card">
                <div className="ct-ico violet">
                  <Mail size={20} strokeWidth={1.8} />
                </div>
                <div className="ct-card-title">Email</div>
                <div className="ct-card-desc">Le canal préféré. On lit chaque message et on répond personnellement.</div>
                <a className="ct-card-link" href="mailto:contact@kordia.fr">
                  contact@kordia.fr
                  <ArrowRight size={15} strokeWidth={2} />
                </a>
              </StaggerItem>

              <StaggerItem className="ct-card">
                <div className="ct-ico green">
                  <Clock size={20} strokeWidth={1.8} />
                </div>
                <div className="ct-card-title">Réponse rapide</div>
                <div className="ct-card-desc">En moyenne moins de 4h sur les jours ouvrés. Pas de chatbot, un humain.</div>
              </StaggerItem>

              <StaggerItem className="ct-card">
                <div className="ct-ico violet">
                  <CalendarClock size={20} strokeWidth={1.8} />
                </div>
                <div className="ct-card-title">Démo personnalisée</div>
                <div className="ct-card-desc">Envie de voir Kordia en action&nbsp;? Réservez 15 min en visio, on vous montre tout.</div>
                <a
                  className="ct-card-link"
                  href="https://calendar.app.google/ugX8Vy3h8zeyNPhe8"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Réserver un créneau
                  <ArrowRight size={15} strokeWidth={2} />
                </a>
              </StaggerItem>

              <StaggerItem className="ct-hours">
                <div className="ct-hours-title">
                  <Clock size={16} strokeWidth={2} />
                  Horaires de support
                </div>
                <div className="ct-hours-row"><span>Lundi – Vendredi</span><strong>9h – 18h</strong></div>
                <div className="ct-hours-row"><span>Samedi</span><strong>10h – 14h</strong></div>
                <div className="ct-hours-row"><span>Dimanche</span><strong>Fermé</strong></div>
                <div className="ct-hours-badge"><span className="dot" /> Réponse sous 24h ouvrées</div>
              </StaggerItem>
            </Stagger>

            {/* ── Form (right) ── */}
            <Reveal delay={0.1}>
              <Suspense fallback={<div className="ct-form-wrap" />}>
                <ContactForm />
              </Suspense>
            </Reveal>

          </div>
        </section>

    </PublicShell>
  );
}
