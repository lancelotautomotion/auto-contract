"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

interface Reservation {
  id: string;
  clientFirstName: string;
  clientLastName: string;
  checkIn: string;
  checkOut: string;
  status: string;
  contractStatus: string | null;
  depositReceived: boolean;
  rent: number | null;
}

interface IcalBlock {
  start: string;
  end: string;
  platform: string;
  label: string;
}

export interface GiteCalendarData {
  id: string;
  name: string;
  color: string;
  reservations: Reservation[];
  icalBlocked: IcalBlock[];
}

const PLATFORM_COLORS: Record<string, string> = {
  airbnb: "#FF385C", abritel: "#1B6BCD", booking: "#003580",
  leboncoin: "#F56B2A", gites_de_france: "#5A8A3B", autre: "#7F77DD",
};
const PLATFORM_LABELS: Record<string, string> = {
  airbnb: "Airbnb", abritel: "Abritel / VRBO", booking: "Booking.com",
  leboncoin: "Leboncoin", gites_de_france: "Gîtes de France", autre: "Autre",
};

const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const DAYS   = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

type Status = { key: 'confirmed' | 'signed' | 'sent' | 'waiting'; label: string };

function getStatus(r: Reservation): Status {
  if (r.depositReceived) return { key: 'confirmed', label: 'Confirmé' };
  if (r.contractStatus === 'SIGNED')    return { key: 'signed',  label: 'Signé' };
  if (r.contractStatus === 'GENERATED') return { key: 'sent',    label: 'Envoyé' };
  return { key: 'waiting', label: 'En attente' };
}

// Day numbers are computed in UTC so DST changes never shift a bar by one day.
function dayNumber(y: number, m: number, d: number) {
  return Math.round(Date.UTC(y, m, d) / 86400000);
}
function dayNumberOf(iso: string) {
  if (iso.length === 10) {
    const [y, m, d] = iso.split('-').map(Number);
    return dayNumber(y, m - 1, d);
  }
  const dt = new Date(iso);
  return dayNumber(dt.getFullYear(), dt.getMonth(), dt.getDate());
}
function dateOfDayNumber(n: number) {
  const u = new Date(n * 86400000);
  return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate());
}
function fmtDate(iso: string) {
  const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}
function nightsOf(start: string, end: string) {
  return dayNumberOf(end) - dayNumberOf(start);
}

type Stay = {
  key: string;
  start: number;
  end: number;
  label: string;
  short: string;
  kind: 'resa' | 'ical';
  group: number;
  status?: Status;
  gite?: GiteCalendarData;
  reservation?: Reservation;
  ical?: IcalBlock;
};

type Segment = Stay & { from: number; to: number; openLeft: boolean; openRight: boolean; lane: number };

function buildStays(
  unified: boolean,
  gites: GiteCalendarData[] | undefined,
  reservations: Reservation[],
  ical: IcalBlock[],
): Stay[] {
  const out: Stay[] = [];
  const push = (rs: Reservation[], ic: IcalBlock[], group: number, gite?: GiteCalendarData) => {
    for (const r of rs) {
      out.push({
        key: `r-${gite?.id ?? ''}-${r.id}`,
        start: dayNumberOf(r.checkIn), end: dayNumberOf(r.checkOut),
        label: `${r.clientFirstName} ${r.clientLastName}`,
        short: `${r.clientFirstName ? r.clientFirstName[0] + '. ' : ''}${r.clientLastName}`,
        kind: 'resa', group, status: getStatus(r), gite, reservation: r,
      });
    }
    for (const b of ic) {
      const name = PLATFORM_LABELS[b.platform] ?? b.label;
      out.push({
        key: `i-${gite?.id ?? ''}-${b.start}-${b.platform}`,
        start: dayNumberOf(b.start), end: dayNumberOf(b.end),
        label: name, short: name, kind: 'ical', group, gite, ical: b,
      });
    }
  };
  if (unified && gites) gites.forEach((g, i) => push(g.reservations, g.icalBlocked, i, g));
  else push(reservations, ical, 0);
  // In the all-properties view each property keeps the upper lanes in a stable order.
  return out.filter(s => s.end >= s.start).sort((a, b) => a.group - b.group || a.start - b.start || b.end - a.end);
}

function layoutWeek(stays: Stay[], weekStart: number): { segments: Segment[]; lanes: number } {
  const weekEnd = weekStart + 7;
  const laneEnds: number[] = [];
  const segments: Segment[] = [];
  for (const s of stays) {
    // A stay occupies the afternoon of check-in through the morning of check-out.
    const a = s.start + 0.5;
    const b = s.end + 0.5;
    if (b <= weekStart || a >= weekEnd) continue;
    const from = Math.max(a, weekStart) - weekStart;
    const to = Math.min(b, weekEnd) - weekStart;
    let lane = laneEnds.findIndex(e => e <= from + 0.001);
    if (lane === -1) { lane = laneEnds.length; laneEnds.push(to); } else laneEnds[lane] = to;
    segments.push({ ...s, from, to, openLeft: a < weekStart, openRight: b > weekEnd, lane });
  }
  return { segments, lanes: laneEnds.length };
}

function StayDetails({ stay }: { stay: Stay }) {
  if (stay.kind === 'ical' && stay.ical) {
    const b = stay.ical;
    const n = nightsOf(b.start, b.end);
    return (
      <>
        <div className="cal-d-head">
          <span className="cal-d-icon" style={{ background: PLATFORM_COLORS[b.platform] ?? 'var(--k-brand)' }}>
            <CalendarDays size={14} strokeWidth={1.6} color="#fff" />
          </span>
          <div className="cal-d-who">
            <div className="cal-d-name">{stay.label}</div>
            <div className="cal-d-sub">Réservé sur une autre plateforme{stay.gite ? ` · ${stay.gite.name}` : ''}</div>
          </div>
        </div>
        <div className="cal-d-dates">
          <div><span>Du</span>{fmtDate(b.start)}</div>
          <div><span>Au</span>{fmtDate(b.end)}</div>
        </div>
        <div className="cal-d-foot"><span>{n} nuit{n > 1 ? 's' : ''}</span></div>
      </>
    );
  }
  const r = stay.reservation!;
  const n = nightsOf(r.checkIn, r.checkOut);
  const initials = `${r.clientFirstName[0] ?? ''}${r.clientLastName[0] ?? ''}`.toUpperCase();
  return (
    <>
      <div className="cal-d-head">
        <span className={`cal-d-avatar st-${stay.status!.key}`}>{initials}</span>
        <div className="cal-d-who">
          <div className="cal-d-name">{stay.label}</div>
          <div className="cal-d-sub">
            <span className={`cal-d-pill st-${stay.status!.key}`}>{stay.status!.label}</span>
            {stay.gite && <span className="cal-d-gite"><i style={{ background: stay.gite.color }} />{stay.gite.name}</span>}
          </div>
        </div>
      </div>
      <div className="cal-d-dates">
        <div><span>Arrivée</span>{fmtDate(r.checkIn)}</div>
        <div><span>Départ</span>{fmtDate(r.checkOut)}</div>
      </div>
      <div className="cal-d-foot">
        <span>{n} nuit{n > 1 ? 's' : ''}</span>
        {r.rent != null && <strong>{r.rent.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</strong>}
      </div>
    </>
  );
}

export default function CalendarView({
  reservations,
  icalBlocked = [],
  multiGites,
  currentGiteId,
  activeView: controlledView,
  onActiveViewChange,
  allLabel = 'Tous les hébergements',
  reservationHrefBase,
}: {
  reservations: Reservation[];
  icalBlocked?: IcalBlock[];
  multiGites?: GiteCalendarData[];
  currentGiteId?: string;
  activeView?: string;
  onActiveViewChange?: (view: string) => void;
  allLabel?: string;
  reservationHrefBase?: string;
}) {
  const router = useRouter();
  const [now] = useState(() => new Date());
  const todayN = dayNumber(now.getFullYear(), now.getMonth(), now.getDate());
  const [baseMonth, setBaseMonth] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [dir, setDir] = useState<1 | -1>(1);
  const [hover, setHover] = useState<{ stay: Stay; rect: DOMRect } | null>(null);
  const [sheet, setSheet] = useState<Stay | null>(null);
  const touchX = useRef<number | null>(null);

  const showMultiToggle = !!multiGites && multiGites.length > 1;
  const [internalView, setInternalView] = useState<string>(showMultiToggle ? 'all' : (currentGiteId ?? 'all'));
  const activeView = controlledView !== undefined ? controlledView : internalView;
  const setActiveView = (v: string) => {
    if (onActiveViewChange) onActiveViewChange(v);
    else setInternalView(v);
  };

  const isUnified = showMultiToggle && activeView === 'all';
  const activeGiteData = showMultiToggle && activeView !== 'all' ? multiGites!.find(g => g.id === activeView) ?? null : null;
  const displayReservations = activeGiteData ? activeGiteData.reservations : reservations;
  const displayIcal = activeGiteData ? activeGiteData.icalBlocked : icalBlocked;

  const stays = useMemo(
    () => buildStays(isUnified, multiGites, displayReservations, displayIcal),
    [isUnified, multiGites, displayReservations, displayIcal],
  );

  const { year, month } = baseMonth;
  const firstN = dayNumber(year, month, 1);
  const lastN = dayNumber(year, month + 1, 0);
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const gridStart = firstN - lead;
  const weekCount = Math.ceil((lastN - gridStart + 1) / 7);
  const weeks = Array.from({ length: weekCount }, (_, w) => gridStart + w * 7);
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const hasIcal = stays.some(s => s.kind === 'ical');

  const shift = (delta: 1 | -1) => {
    setDir(delta);
    setHover(null);
    setBaseMonth(b => {
      const m = b.month + delta;
      return { year: b.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
    });
  };
  const goToday = () => {
    setDir(year * 12 + month > now.getFullYear() * 12 + now.getMonth() ? -1 : 1);
    setBaseMonth({ year: now.getFullYear(), month: now.getMonth() });
  };

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSheet(null); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [sheet]);

  const hrefFor = (s: Stay) => {
    if (!s.reservation) return null;
    if (reservationHrefBase) return `${reservationHrefBase}/${s.reservation.id}`;
    const giteId = s.gite?.id ?? activeGiteData?.id ?? currentGiteId ?? '';
    return `/dashboard/${giteId}/reservations/${s.reservation.id}`;
  };

  const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const onStayClick = (s: Stay) => {
    const href = hrefFor(s);
    if (href && finePointer()) { router.push(href); return; }
    setHover(null);
    setSheet(s);
  };

  const sheetHref = sheet ? hrefFor(sheet) : null;

  return (
    <div className="kcal">
      {showMultiToggle && (
        <div className="kcal-chips" role="tablist" aria-label="Hébergement affiché">
          <button role="tab" aria-selected={activeView === 'all'} className={`kcal-chip${activeView === 'all' ? ' on' : ''}`} onClick={() => setActiveView('all')}>
            {allLabel}
          </button>
          {multiGites!.map(g => (
            <button
              key={g.id}
              role="tab"
              aria-selected={activeView === g.id}
              className={`kcal-chip${activeView === g.id ? ' on' : ''}`}
              onClick={() => setActiveView(g.id)}
            >
              <i style={{ background: g.color }} />
              {g.name}
            </button>
          ))}
        </div>
      )}

      <div className="kcal-head">
        <div className="kcal-title" aria-live="polite">
          <strong>{MONTHS[month]}</strong> {year}
        </div>
        <div className="kcal-nav">
          {!isCurrentMonth && <button className="kcal-today" onClick={goToday}>Aujourd&apos;hui</button>}
          <button className="kcal-arrow" onClick={() => shift(-1)} aria-label="Mois précédent"><ChevronLeft size={18} strokeWidth={2} /></button>
          <button className="kcal-arrow" onClick={() => shift(1)} aria-label="Mois suivant"><ChevronRight size={18} strokeWidth={2} /></button>
        </div>
      </div>

      <div className="kcal-dow" aria-hidden>
        {DAYS.map((d, i) => <span key={d} className={i >= 5 ? 'we' : undefined}>{d}</span>)}
      </div>

      <div
        key={`${year}-${month}-${activeView}`}
        className={`kcal-grid ${dir === 1 ? 'from-right' : 'from-left'}`}
        onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 60) shift(dx < 0 ? 1 : -1);
        }}
      >
        {weeks.map(ws => {
          const { segments, lanes } = layoutWeek(stays, ws);
          return (
            <div key={ws} className="kcal-week" style={{ ['--lanes' as string]: Math.max(lanes, 1) }}>
              {Array.from({ length: 7 }, (_, i) => {
                const n = ws + i;
                const d = dateOfDayNumber(n);
                const out = n < firstN || n > lastN;
                const cls = ['kcal-day', out && 'out', n === todayN && 'today', n < todayN && 'past', i >= 5 && 'we'].filter(Boolean).join(' ');
                return (
                  <div key={n} className={cls}>
                    <span className="kcal-num">{d.getDate()}</span>
                  </div>
                );
              })}
              {segments.map(s => {
                const width = s.to - s.from;
                const style: React.CSSProperties & Record<string, string | number> = {
                  left: `calc(${(s.from / 7) * 100}% + ${s.openLeft ? 0 : 1}px)`,
                  width: `calc(${(width / 7) * 100}% - ${(s.openLeft ? 0 : 1) + (s.openRight ? 0 : 1)}px)`,
                  ['--lane']: s.lane,
                };
                if (isUnified && s.gite && s.kind === 'resa') style['--c'] = s.gite.color;
                const cls = [
                  'kcal-bar',
                  s.kind === 'ical' ? 'ical' : isUnified ? 'gite' : `st-${s.status!.key}`,
                  s.openLeft && 'open-l',
                  s.openRight && 'open-r',
                ].filter(Boolean).join(' ');
                const text = width >= 2.5 ? s.label : s.short;
                return (
                  <button
                    key={s.key}
                    className={cls}
                    style={style}
                    onClick={() => onStayClick(s)}
                    onMouseEnter={e => { if (finePointer()) setHover({ stay: s, rect: e.currentTarget.getBoundingClientRect() }); }}
                    onMouseLeave={() => setHover(null)}
                    aria-label={`${s.label}${s.gite ? `, ${s.gite.name}` : ''}`}
                  >
                    {isUnified && s.gite && s.kind === 'resa' && <i className="kcal-bar-dot" />}
                    {width >= 1 && <span>{text}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="kcal-legend">
        {isUnified ? (
          multiGites!.map(g => <span key={g.id}><i style={{ background: g.color }} />{g.name}</span>)
        ) : (
          <>
            <span><i className="st-confirmed" />Confirmé</span>
            <span><i className="st-signed" />Signé</span>
            <span><i className="st-sent" />Envoyé</span>
            <span><i className="st-waiting" />En attente</span>
          </>
        )}
        {hasIcal && <span><i className="ical" />Autres plateformes</span>}
      </div>

      {hover && (
        <div
          className={`kcal-pop${hover.rect.top < 240 ? ' below' : ''}`}
          style={{
            left: Math.max(8, Math.min(hover.rect.left + hover.rect.width / 2 - 130, window.innerWidth - 268)),
            top: hover.rect.top < 240 ? hover.rect.bottom + 10 : hover.rect.top - 10,
          }}
          role="tooltip"
        >
          <StayDetails stay={hover.stay} />
        </div>
      )}

      {sheet && createPortal(
        <div className="kcal-sheet-wrap" onClick={() => setSheet(null)}>
          <div className="kcal-sheet" role="dialog" aria-modal="true" aria-label={sheet.label} onClick={e => e.stopPropagation()}>
            <div className="kcal-grabber" />
            <button className="kcal-sheet-close" onClick={() => setSheet(null)} aria-label="Fermer"><X size={16} strokeWidth={2} /></button>
            <StayDetails stay={sheet} />
            {sheetHref && (
              <button className="btn btn-violet kcal-sheet-cta" onClick={() => router.push(sheetHref)}>
                Ouvrir la réservation
              </button>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
