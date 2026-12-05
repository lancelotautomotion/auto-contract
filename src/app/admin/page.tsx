import { loadMetrics } from "./_lib/metrics";
import { plural, Kpi, Section, WeekBars, Empty, Delta, eur, num, duration, dShort, dLong } from "./_lib/ui";
import AdminUsersManager from "./AdminUsersManager";

export default async function AdminPage() {
  const m = await loadMetrics();
  const { revenue: rv, acquisition: aq, volume: vo, contracts: ct, emails: em, requests: rq, activation: ac, park } = m;
  const quota = Math.min(100, em.resendToday);
  const top = m.funnel[0].count || 1;

  return (
    <div className="ad-page">
      <header className="ad-hero-head ad-rise">
        <div>
          <p className="ad-eyebrow">Pilotage</p>
          <h1>Vue d&apos;ensemble</h1>
        </div>
        <p className="ad-stamp">
          <span className="ad-live" aria-hidden="true" />
          Données en direct · {m.now.toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}
        </p>
      </header>

      <nav className="ad-jump" aria-label="Sections">
        {[["revenus", "Revenus"], ["croissance", "Croissance"], ["volume", "Volume géré"], ["activation", "Activation"], ["sante", "Santé"], ["surveiller", "À surveiller"], ["comptes", "Comptes"]].map(([id, l]) => (
          <a key={id} href={`#${id}`}>{l}</a>
        ))}
      </nav>

      {/* ── REVENUS ─────────────────────────────────────────────────────── */}
      <Section id="revenus" title="Revenus" sub="Estimés à partir des tarifs catalogue et du nombre d'hébergements de chaque abonné.">
        <div className="ad-grid ad-grid-rev">
          <div className="ad-card ad-mrr ad-rise">
            <div className="ad-kpi-label">Revenu mensuel récurrent</div>
            <div className="ad-mrr-value">{eur(rv.mrr)}</div>
            <div className="ad-mrr-sub">soit {eur(rv.arr)} par an</div>
            <div className="ad-mrr-row">
              <div><strong>{rv.paying}</strong><span>abonnés payants</span></div>
              <div><strong>{rv.arpa === null ? "—" : eur(rv.arpa)}</strong><span>par abonné</span></div>
              <div><strong>{eur(rv.pipelineMrr)}</strong><span>en essai (potentiel)</span></div>
            </div>
          </div>
          <Kpi i={1} label="Conversion essai → payant" value={rv.conversion === null ? "—" : `${rv.conversion} %`}
            hint={rv.decided ? `${rv.paying} payants sur ${rv.decided} essais terminés` : "Aucun essai terminé pour l'instant"} />
          <Kpi i={2} label="Essais en cours" value={rv.trialsLive}
            hint={m.trialsEnding.length ? `${m.trialsEnding.length} se terminent dans les 7 jours` : "Aucun ne se termine cette semaine"} />
          <Kpi i={3} label="Comptes expirés" value={rv.expired} tone={rv.churn30 > 3 ? "bad" : undefined}
            hint={`${rv.churn30} sur les 30 derniers jours`} />
          {rv.trialsOverdue > 0 && (
            <Kpi i={4} tone="warn" label="Essais échus non basculés" value={rv.trialsOverdue}
              hint="Date de fin dépassée mais toujours en essai : vérifier la tâche planifiée." />
          )}
        </div>
      </Section>

      {/* ── CROISSANCE ──────────────────────────────────────────────────── */}
      <Section id="croissance" title="Croissance" sub="Par semaine (lundi → dimanche, heure de Paris), 12 dernières semaines.">
        <div className="ad-grid ad-grid-3">
          <WeekBars title="Inscriptions" total={num(aq.total)} values={m.series.signups} weeks={m.series.weeks} />
          <WeekBars title="Réservations créées" total={num(m.series.reservations.reduce((a, b) => a + b, 0))} values={m.series.reservations} weeks={m.series.weeks} />
          <WeekBars title="Contrats signés" total={num(m.series.signed.reduce((a, b) => a + b, 0))} values={m.series.signed} weeks={m.series.weeks} tone="success" />
        </div>
        <div className="ad-grid ad-grid-4">
          <Kpi label="Inscrits au total" value={num(aq.total)} hint={`${plural(aq.gite, "gîte")} · ${plural(aq.maison, "maison d'hôtes", "maisons d'hôtes")}`} />
          <Kpi i={1} label="Inscrits 7 jours" value={aq.signups7} delta={aq.delta7} hint="vs les 7 jours précédents" />
          <Kpi i={2} label="Inscrits 30 jours" value={aq.signups30} delta={aq.delta30} hint="vs les 30 jours précédents" />
          <Kpi i={3} label="Parc géré" value={num(park.gites + park.guesthouses)} hint={`${plural(park.gites, "gîte")} · ${plural(park.guesthouses, "maison")} · ${plural(park.rooms, "chambre")}`} />
        </div>
      </Section>

      {/* ── VOLUME ──────────────────────────────────────────────────────── */}
      <Section id="volume" title="Volume géré par Kordia" sub="Loyers des contrats signés, hors réservations annulées ou refusées.">
        <div className="ad-grid ad-grid-4">
          <Kpi label="Loyers signés au total" value={eur(vo.rentSigned)} hint={plural(vo.signedCount, "contrat signé", "contrats signés")} />
          <Kpi i={1} label="Loyers signés 30 jours" value={eur(vo.rentSigned30)} delta={vo.rentDelta30} hint="vs les 30 jours précédents" />
          <Kpi i={2} label="Acomptes encaissés" value={eur(vo.depositsIn)} hint="marqués « reçu » par les gérants" />
          <Kpi i={3} label="Acomptes en attente" value={eur(vo.depositsOpenAmount)} tone={vo.depositsOpenCount ? "warn" : undefined} hint={`${plural(vo.depositsOpenCount, "contrat signé non soldé", "contrats signés non soldés")}`} />
          <Kpi i={4} label="Panier moyen" value={eur(vo.avgBasket)} hint="loyer moyen d'un contrat signé" />
          <Kpi i={5} label="Durée moyenne" value={vo.avgNights === null ? "—" : `${vo.avgNights.toFixed(1).replace(".", ",")} nuits`} hint="par séjour signé" />
          <Kpi i={6} label="Arrivées à 30 jours" value={vo.upcomingStays} hint="séjours qui commencent d'ici un mois" />
          <Kpi i={7} label="Demandes en attente" value={rq.pending} tone={rq.oldestPendingDays !== null && rq.oldestPendingDays > 3 ? "warn" : undefined}
            hint={rq.pending ? `la plus ancienne a ${rq.oldestPendingDays} j · ${plural(rq.refused30, "refusée")} en 30 j` : `${plural(rq.refused30, "refusée")} en 30 j`} />
        </div>
      </Section>

      {/* ── ACTIVATION ──────────────────────────────────────────────────── */}
      <Section id="activation" title="Activation" sub="Chaque étape compte les comptes l'ayant atteinte au moins une fois.">
        <div className="ad-grid ad-grid-funnel">
          <div className="ad-card ad-funnel ad-rise">
            {m.funnel.map((s, i) => {
              const prev = i ? m.funnel[i - 1].count : null;
              const share = Math.round((s.count / top) * 100);
              return (
                <div key={s.label} className="ad-fstep" style={{ "--i": i } as React.CSSProperties}>
                  <div className="ad-fstep-head">
                    <span className="ad-fstep-label">{s.label}</span>
                    <span className="ad-fstep-count">{num(s.count)}</span>
                    <span className="ad-fstep-share">{share} %</span>
                  </div>
                  <div className="ad-fbar"><span style={{ width: `${share}%` }} className={i >= 3 ? "is-late" : ""} /></div>
                  {prev !== null && prev > 0 && (
                    <div className="ad-fstep-conv">{Math.round((s.count / prev) * 100)} % de l&apos;étape précédente</div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="ad-grid ad-grid-2 ad-tight">
            <Kpi label="Délai jusqu'au 1er contrat" value={duration(ac.ttvHours)} hint="médiane, depuis l'inscription" />
            <Kpi i={1} label="Activés en 7 jours" value={ac.activation7 === null ? "—" : `${ac.activation7} %`}
              hint={`${ac.activatedIn7} sur ${ac.cohort} inscrits des 90 derniers jours`} />
            <Kpi i={2} label="Comptes actifs 7 jours" value={ac.active7} hint="réservation créée, contrat envoyé ou signé" />
            <Kpi i={3} label="Comptes actifs 30 jours" value={ac.active30} hint={`${aq.total ? Math.round((ac.active30 / aq.total) * 100) : 0} % de la base`} />
            <Kpi i={4} label="Essais sur soi-même" value={ac.essais.created} hint={`lancés par ${plural(ac.essais.accounts, "compte", "comptes")}, hors chiffres ci-dessus`} />
            <Kpi i={5} label="Essais menés au bout" value={ac.essais.signed} hint={`${ac.essais.sent} envoyés, ${ac.essais.signed} signés`} />
          </div>
        </div>
      </Section>

      {/* ── SANTÉ ───────────────────────────────────────────────────────── */}
      <Section id="sante" title="Santé du service">
        <div className="ad-grid ad-grid-4">
          <Kpi label="Taux de signature" value={ct.signatureRate === null ? "—" : `${ct.signatureRate} %`} hint={`${num(ct.signed)} signés sur ${num(ct.sent)} envoyés`} />
          <Kpi i={1} label="Délai de signature" value={duration(ct.sigDelayHours)} hint="médiane entre envoi et signature" />
          <Kpi i={2} label="En attente de signature" value={ct.awaiting} tone={ct.awaiting3d > 5 ? "warn" : undefined} hint={`dont ${ct.awaiting3d} depuis plus de 3 jours`} />
          <Kpi i={3} label="Contrats en erreur" value={ct.errors} tone={ct.errors ? "bad" : "good"} hint={ct.errors ? "génération ou envoi échoué" : "aucune erreur"} />
          <Kpi i={4} label="Calendriers iCal" value={park.feeds} tone={park.staleFeeds ? "warn" : undefined} hint={park.feeds ? `${park.staleFeeds} non synchronisés depuis 24 h` : "aucun calendrier connecté"} />
          <div className="ad-card ad-emails ad-rise" style={{ "--i": 5 } as React.CSSProperties}>
            <div className="ad-kpi-label">Emails de contrat</div>
            <div className="ad-emails-row">
              <div><strong>{em.today}</strong><span>aujourd&apos;hui <Delta value={em.delta} /></span></div>
              <div><strong>{em.yesterday}</strong><span>hier</span></div>
              <div><strong>{em.last7}</strong><span>7 jours</span></div>
              <div><strong>{em.reminders7}</strong><span>relances 7 j</span></div>
            </div>
            <div className="ad-quota">
              <div className="ad-quota-head"><span>Envois Resend estimés aujourd&apos;hui</span><strong>{em.resendToday} / 100</strong></div>
              <div className={`ad-quota-bar${quota > 80 ? " is-bad" : quota > 60 ? " is-warn" : ""}`}><span style={{ width: `${quota}%` }} /></div>
              <p>Contrats, relances, signatures et acomptes. Les demandes publiques et emails d&apos;essai ne sont pas comptés.</p>
            </div>
          </div>
        </div>
      </Section>

      {/* ── À SURVEILLER ────────────────────────────────────────────────── */}
      <Section id="surveiller" title="À surveiller">
        <div className="ad-grid ad-grid-3">
          <div className="ad-card ad-list ad-rise">
            <div className="ad-list-head"><h3>Essais qui se terminent</h3><span>7 prochains jours</span></div>
            {m.trialsEnding.length === 0 ? <Empty>Aucun essai ne se termine cette semaine.</Empty> : (
              <ul>
                {m.trialsEnding.map(t => {
                  const days = Math.max(0, Math.ceil((t.endsAt.getTime() - m.now.getTime()) / 86_400_000));
                  return (
                    <li key={t.email}>
                      <div className="ad-li-main"><strong>{t.name ?? t.email}</strong><span>{t.email}</span></div>
                      <div className="ad-li-side">
                        <span className={`ad-pill ${t.signed ? "ok" : t.activated ? "mid" : "ko"}`}>{t.signed ? "A signé" : t.activated ? "A envoyé" : "Pas activé"}</span>
                        <span className="ad-li-days">J-{days}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="ad-card ad-list ad-rise" style={{ "--i": 1 } as React.CSSProperties}>
            <div className="ad-list-head"><h3>Abonnés inactifs</h3><span>aucune activité depuis 30 j</span></div>
            {ac.atRisk.length === 0 ? <Empty>Tous les abonnés sont actifs.</Empty> : (
              <ul>
                {ac.atRisk.slice(0, 8).map(u => (
                  <li key={u.email}>
                    <div className="ad-li-main"><strong>{u.name ?? u.email}</strong><span>{u.email}</span></div>
                    <div className="ad-li-side"><span className="ad-li-days">{u.last ? `depuis le ${dShort(u.last)}` : "jamais actif"}</span></div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="ad-card ad-list ad-rise" style={{ "--i": 2 } as React.CSSProperties}>
            <div className="ad-list-head"><h3>Acomptes en retard</h3><span>signés depuis plus de 7 j</span></div>
            {m.late.length === 0 ? <Empty>Aucun acompte en retard.</Empty> : (
              <ul>
                {m.late.map((l, i) => (
                  <li key={i}>
                    <div className="ad-li-main"><strong>{l.property}</strong><span>{dShort(l.checkIn)} → {dShort(l.checkOut)}</span></div>
                    <div className="ad-li-side"><strong className="ad-li-amount">{eur(l.deposit)}</strong><span className={`ad-pill ${l.days > 14 ? "ko" : "mid"}`}>{l.days} j</span></div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Section>

      {/* ── TOP HÉBERGEMENTS ────────────────────────────────────────────── */}
      <Section title="Meilleurs hébergements" sub="Classés par loyers signés.">
        {m.topProperties.length === 0 ? <Empty>Aucune réservation pour l&apos;instant.</Empty> : (
          <div className="ad-card ad-table-card ad-rise">
            <table className="ad-table">
              <thead><tr><th>Hébergement</th><th className="hide-sm">Gérant</th><th className="num">Résas</th><th className="num hide-sm">Signés</th><th className="num">Loyers signés</th></tr></thead>
              <tbody>
                {m.topProperties.map((p, i) => (
                  <tr key={p.id}>
                    <td><div className="ad-prop"><span className="ad-rank">{i + 1}</span><div><strong>{p.name}</strong><span>{p.kind === "maison" ? "Maison d'hôtes" : "Gîte"}{p.city ? ` · ${p.city}` : ""}</span></div></div></td>
                    <td className="muted hide-sm">{p.owner}</td>
                    <td className="num">{p.res}</td>
                    <td className="num hide-sm">{p.signed}</td>
                    <td className="num strong">{eur(p.rent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* ── COMPTES ─────────────────────────────────────────────────────── */}
      <Section id="comptes" title="Comptes" sub={`${num(aq.total)} comptes · dernier inscrit le ${m.users[0] ? dLong(m.users[0].createdAt) : "—"}`}>
        <AdminUsersManager initialUsers={m.users} now={m.now.toISOString()} />
      </Section>
    </div>
  );
}
