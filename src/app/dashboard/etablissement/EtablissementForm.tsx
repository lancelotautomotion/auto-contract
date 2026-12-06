"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { CheckCircle, Home, Clock, Link as LinkIcon, Check, Copy, ExternalLink, AlertTriangle, Image, Eye, Plus, Trash2, X, Upload, Undo2, Redo2, Bold, Italic, Underline, List, Search, RotateCcw, Braces } from "lucide-react";
import { DEFAULT_CONTRACT_TEMPLATE, DEFAULT_GUESTHOUSE_CONTRACT_TEMPLATE, mergeTemplates } from "@/lib/defaultContractTemplate";
import {
  parseStored, serializeLines, classifyLine, splitRunsAtPipe,
  resolveRun, runsPlain, templateHasVar, domToLines, PREVIEW_SIZE_PX,
  type Line, type Run,
} from "@/lib/contractFormat";
import DocumentsTab from "./DocumentsTab";
import IcalTab from "./IcalTab";
import RoomsManager from "@/app/dashboard/maisons-hotes/RoomsManager";
import { confirmDialog } from "@/app/dashboard/_ui/Dialog";

const EXAMPLE_DATA: Record<string, string> = {
  prenom_client: 'Marie', nom_client: 'Dupont', email_client: 'marie.dupont@email.com',
  telephone_client: '06 12 34 56 78', adresse_client: '12 rue des Lilas',
  ville_client: 'Lyon', code_postal_client: '69003',
  date_entree: '15 juillet 2025', date_sortie: '22 juillet 2025',
  loyer: '1 200,00', acompte: '360,00', solde: '930,00',
  hebergement: '1 200,00', restauration: '90,00', total_sejour: '1 290,00',
  nombre_nuits: '7',
  menage: '90,00', taxe_sejour: '1,65',
  options: '- Bain nordique : 50,00 €\n- Linge de maison : inclus',
  date_du_jour: '28 mars 2026', code_postal_gite: '93400',
  mediateur: "Conformément aux articles L.611-1 et suivants du Code de la consommation, en cas de litige non résolu à l'amiable, le client peut saisir gratuitement le médiateur de la consommation suivant : AME CONSO — 11 place Dauphine, 75001 Paris — www.mediationconso-ame.com",
};

function buildPreviewVars(form: { giteName: string; address: string; city: string; zipCode: string; email: string; phone: string }): Record<string, string> {
  return {
    ...EXAMPLE_DATA,
    nom_gite: form.giteName || 'Le Clos du Marida',
    adresse_gite: form.address || '26 rue Soubise',
    ville_gite: form.city || 'Saint-Ouen-sur-Seine',
    code_postal_gite: form.zipCode || '93400',
    email_gite: form.email || 'contact@gite.fr',
    telephone_gite: form.phone || '07 81 52 27 76',
  };
}

function runCss(run: Run): React.CSSProperties {
  return {
    fontWeight: run.bold === true ? 700 : run.bold === false ? 400 : undefined,
    fontStyle: run.italic ? 'italic' : undefined,
    textDecoration: run.underline ? 'underline' : undefined,
    fontSize: run.size ? `${PREVIEW_SIZE_PX[run.size]}px` : undefined,
  };
}

function RunsView({ runs, vars }: { runs: Run[]; vars: Record<string, string> }) {
  return (
    <>
      {runs.map((r, i) => {
        const text = resolveRun(r, vars);
        if (!text) return null;
        return <span key={i} style={runCss(r)}>{text}</span>;
      })}
    </>
  );
}

function PreviewLine({ line, vars }: { line: Line; vars: Record<string, string> }) {
  const kind = classifyLine(line);
  if (kind === 'empty') return <div style={{ height: '8px' }} />;

  if (kind === 'twocol') {
    const split = splitRunsAtPipe(line.runs);
    if (!split) return null;
    const lPlain = runsPlain(split.left).trim();
    const rPlain = runsPlain(split.right).trim();
    const isSigLine = /^_+$/.test(lPlain) && /^_+$/.test(rPlain);
    const isHeader = lPlain === lPlain.toUpperCase() && lPlain.length > 2 && !isSigLine;
    if (isSigLine) return (
      <div style={{ display: 'flex', gap: '16px', margin: '6px 0 4px' }}>
        <div style={{ flex: 1, borderBottom: '0.5px solid #CEC8BF', height: '12px' }} />
        <div style={{ flex: 1, borderBottom: '0.5px solid #CEC8BF', height: '12px' }} />
      </div>
    );
    const sideStyle: React.CSSProperties = { flex: 1, margin: 0, fontSize: isHeader ? '10px' : '11px', fontWeight: isHeader ? 700 : 400, color: isHeader ? '#7A7570' : '#1C1C1A', letterSpacing: isHeader ? '0.8px' : 0 };
    return (
      <div style={{ display: 'flex', gap: '16px', margin: isHeader ? '10px 0 4px' : '2px 0' }}>
        <p style={sideStyle}>{isHeader ? lPlain : <RunsView runs={split.left} vars={vars} />}</p>
        <p style={sideStyle}>{isHeader ? rPlain : <RunsView runs={split.right} vars={vars} />}</p>
      </div>
    );
  }

  if (kind === 'article') {
    return <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--k-ink)', margin: '10px 0 3px', letterSpacing: '0.3px' }}><RunsView runs={line.runs} vars={vars} /></p>;
  }
  if (kind === 'label') {
    return <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--k-ink-2)', letterSpacing: '1px', margin: '12px 0 4px', borderBottom: '0.5px solid #CEC8BF', paddingBottom: '3px' }}><RunsView runs={line.runs} vars={vars} /></p>;
  }

  // Expand multi-line resolved values (e.g. {{options}} → plusieurs lignes)
  const resolvedFull = line.runs.map(r => resolveRun(r, vars)).join('');
  if (resolvedFull.includes('\n')) {
    const subLines = resolvedFull.split('\n');
    return (
      <>
        {subLines.map((sub, i) => {
          if (!sub.trim()) return <div key={i} style={{ height: '4px' }} />;
          const isBullet = sub.trimStart().startsWith('-');
          return <p key={i} style={{ fontSize: '11px', color: 'var(--k-ink)', margin: '1px 0', lineHeight: 1.5, paddingLeft: isBullet ? '8px' : undefined }}>{sub}</p>;
        })}
      </>
    );
  }

  const isBullet = runsPlain(line.runs).trimStart().startsWith('-');
  return (
    <p style={{ fontSize: '11px', color: 'var(--k-ink)', margin: '1px 0', lineHeight: 1.5, textAlign: line.align, paddingLeft: isBullet ? '8px' : undefined }}>
      <RunsView runs={line.runs} vars={vars} />
    </p>
  );
}

interface GiteOption { id?: string; label: string; price: number; }
interface GiteDoc { id: string; label: string; fileName: string; mimeType: string; createdAt: string; }
interface GiteData {
  id: string; name: string; email: string; phone: string;
  address: string; city: string; zipCode: string;
  slug: string;
  contractTemplateGeneral: string;
  contractTemplateHouseRules: string;
  logoUrl: string;
  capacity: number; cleaningFee: number; touristTax: number;
  mediatorInfo: string;
  options: GiteOption[];
  documents: GiteDoc[];
}

interface GuesthouseRoomLite { id: string; name: string; slug: string | null; capacity: number; basePrice: number; cleaningFee: number; specificClauses: string | null; active: boolean; }
interface GuesthouseData {
  slug: string | null;
  id: string; name: string; email: string; phone: string;
  address: string; city: string; zipCode: string;
  contractTemplateGeneral: string;
  contractTemplateHouseRules: string;
  logoUrl: string;
  capacity: number; touristTax: number;
  defaultDepositPercentage: number;
  mediatorInfo: string;
  rooms: GuesthouseRoomLite[];
  documents: GiteDoc[];
}

const TABS_GITE = ['Informations', 'Options', 'Contrat', 'Logo', 'Documents', 'iCal'] as const;
const TABS_GUESTHOUSE = ['Informations', 'Chambres', 'Contrat', 'Logo', 'Documents', 'iCal'] as const;
type Tab = (typeof TABS_GITE)[number] | (typeof TABS_GUESTHOUSE)[number];
type EditorZone = 'general' | 'houseRules';

type VarCat = 'client' | 'booking' | 'gite' | 'chambre';

const VARIABLES_BASE: Array<[string, string, VarCat]> = [
  ['{{prenom_client}}', 'Prénom client', 'client'],
  ['{{nom_client}}', 'Nom client', 'client'],
  ['{{email_client}}', 'Email client', 'client'],
  ['{{telephone_client}}', 'Tél. client', 'client'],
  ['{{adresse_client}}', 'Adresse client', 'client'],
  ['{{ville_client}}', 'Ville client', 'client'],
  ['{{code_postal_client}}', 'CP client', 'client'],
  ['{{date_entree}}', 'Arrivée', 'booking'],
  ['{{date_sortie}}', 'Départ', 'booking'],
  ['{{loyer}}', 'Loyer €', 'booking'],
  ['{{acompte}}', 'Acompte €', 'booking'],
  ['{{solde}}', 'Solde €', 'booking'],
  ['{{menage}}', 'Ménage €', 'booking'],
  ['{{taxe_sejour}}', 'Taxe séjour', 'booking'],
  ['{{options}}', 'Options', 'booking'],
  ['{{nom_gite}}', 'Nom gîte', 'gite'],
  ['{{adresse_gite}}', 'Adresse gîte', 'gite'],
  ['{{ville_gite}}', 'Ville gîte', 'gite'],
  ['{{code_postal_gite}}', 'CP gîte', 'gite'],
  ['{{email_gite}}', 'Email gîte', 'gite'],
  ['{{telephone_gite}}', 'Tél. gîte', 'gite'],
  ['{{date_du_jour}}', 'Date du jour', 'gite'],
  ['{{mediateur}}', 'Médiateur conso.', 'gite'],
];

// Variables additionnelles disponibles uniquement en mode maison d'hôtes (location à la chambre).
const VARIABLES_GUESTHOUSE: Array<[string, string, VarCat]> = [
  ['{{nom_chambre}}', 'Nom de la chambre', 'chambre'],
  ['{{capacite_chambre}}', 'Capacité (pers.)', 'chambre'],
  ['{{prix_chambre_nuit}}', 'Prix/nuit chambre €', 'chambre'],
  ['{{specificites_chambre}}', 'Clauses spécifiques', 'chambre'],
  ['{{nombre_nuits}}', 'Nombre de nuits', 'booking'],
  ['{{hebergement}}', 'Hébergement €', 'booking'],
  ['{{restauration}}', 'Restauration €', 'booking'],
  ['{{total_sejour}}', 'Total séjour €', 'booking'],
];

// Balises dont l'absence rend le contrat juridiquement incomplet (selon le mode).
// `alternatives` liste des balises sémantiquement équivalentes : la présence d'au
// moins une d'entre elles suffit à valider l'exigence (ex. {{loyer}} OU {{hebergement}}).
type MandatoryTag = { key: string; label: string; alternatives?: string[] };

const MANDATORY_TAGS_GITE: MandatoryTag[] = [
  { key: 'nom_client',    label: 'Nom client' },
  { key: 'prenom_client', label: 'Prénom client' },
  { key: 'date_entree',   label: 'Arrivée' },
  { key: 'date_sortie',   label: 'Départ' },
  { key: 'loyer',         label: 'Loyer €', alternatives: ['hebergement'] },
  { key: 'acompte',       label: 'Acompte €' },
  { key: 'nom_gite',      label: 'Nom gîte' },
];
const MANDATORY_TAGS_GUESTHOUSE: MandatoryTag[] = [
  { key: 'nom_client',    label: 'Nom client' },
  { key: 'prenom_client', label: 'Prénom client' },
  { key: 'date_entree',   label: 'Arrivée' },
  { key: 'date_sortie',   label: 'Départ' },
  { key: 'hebergement',   label: 'Hébergement €', alternatives: ['loyer'] },
  { key: 'acompte',       label: 'Acompte €' },
  { key: 'nom_gite',      label: 'Nom gîte' },
  { key: 'nom_chambre',   label: 'Nom de la chambre' },
];

const VAR_LABELS: Record<string, string> = Object.fromEntries(
  [...VARIABLES_BASE, ...VARIABLES_GUESTHOUSE].map(([v, label]) => [v.slice(2, -2), label])
);

const VAR_CATEGORY: Record<string, VarCat> = Object.fromEntries(
  [...VARIABLES_BASE, ...VARIABLES_GUESTHOUSE].map(([v, , cat]) => [v.slice(2, -2), cat])
);

function makeChipHTML(varName: string): string {
  const label = VAR_LABELS[varName] || varName;
  const cat = VAR_CATEGORY[varName] || 'client';
  return (
    `<span contenteditable="false" data-var="${varName}" class="kv kv-${cat}">${label}` +
    `<span data-del="${varName}" class="kv-x" title="Retirer">&times;</span>` +
    `</span>`
  );
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function runToEditorHTML(run: Run): string {
  if (run.varName) return makeChipHTML(run.varName);
  let html = escapeHtml(run.text ?? '');
  if (run.size === 'sm') html = `<span class="sz-sm">${html}</span>`;
  else if (run.size === 'lg') html = `<span class="sz-lg">${html}</span>`;
  if (run.underline) html = `<u>${html}</u>`;
  if (run.italic) html = `<i>${html}</i>`;
  if (run.bold) html = `<b>${html}</b>`;
  return html;
}

function lineToEditorHTML(line: Line): string {
  const kind = classifyLine(line);
  const inner = line.runs.map(runToEditorHTML).join('') || '<br>';
  const align = line.align ? ` style="text-align:${line.align}"` : '';
  const kindAttr = (kind !== 'normal' && kind !== 'empty') ? ` data-kind="${kind}"` : '';
  return `<div${kindAttr}${align}>${inner}</div>`;
}

function applyEditorKinds(el: HTMLDivElement) {
  const lines = domToLines(el);
  Array.from(el.querySelectorAll(':scope > div')).forEach((div, i) => {
    const line = lines[i];
    if (!line) { div.removeAttribute('data-kind'); return; }
    const kind = classifyLine(line);
    if (kind !== 'normal' && kind !== 'empty') div.setAttribute('data-kind', kind);
    else div.removeAttribute('data-kind');
  });
}

function buildEditorHTML(stored: string): string {
  const lines = parseStored(stored);
  if (lines.length === 0) return '<div><br></div>';
  return lines.map(lineToEditorHTML).join('');
}

function readEditorTemplate(el: HTMLDivElement): string {
  return serializeLines(domToLines(el));
}

// Nettoie le texte brut collé depuis Word ou d'autres sources
function sanitizePastedText(text: string): string {
  return text
    .replace(/[‘’‚‛]/g, "'")   // guillemets simples typographiques → apostrophe droite
    .replace(/[“”„‟]/g, '"')    // guillemets doubles typographiques → guillemet droit
    .replace(/[«»]/g, '"')                // guillemets français «» → guillemet droit
    .replace(/[   ]/g, ' ')          // espaces insécables/fines → espace normale
    .replace(/­/g, '')                         // tiret conditionnel (soft hyphen) → supprimé
    .replace(/‑/g, '-')                        // tiret insécable → tiret normal
    .replace(/–/g, '-')                        // tiret moyen (en-dash) → tiret normal
    .replace(/—/g, ' - ')                      // tiret long (em-dash) → espace-tiret-espace
    .replace(/…/g, '...')                      // points de suspension → trois points
    .replace(/[​‌‍﻿]/g, '')     // caractères de largeur nulle
    .replace(/\r\n/g, '\n')                       // fins de ligne Windows \u2192 Unix
    .replace(/\n{3,}/g, '\n\n');                 // max 2 lignes vides consécutives
}

export default function EtablissementForm({ gite, guesthouse, dangerZone, initialTab }: { gite?: GiteData; guesthouse?: GuesthouseData; dangerZone?: React.ReactNode; initialTab?: string }) {
  const mode: 'gite' | 'guesthouse' = guesthouse ? 'guesthouse' : 'gite';
  // Source d'information unifiée — toutes les UIs lisent depuis "src" sauf champs gite-spécifiques.
  const src = (guesthouse ?? gite)!;
  const TABS = mode === 'guesthouse' ? TABS_GUESTHOUSE : TABS_GITE;
  const activeVariables = mode === 'guesthouse' ? [...VARIABLES_BASE, ...VARIABLES_GUESTHOUSE] : VARIABLES_BASE;
  const activeMandatoryTags = mode === 'guesthouse' ? MANDATORY_TAGS_GUESTHOUSE : MANDATORY_TAGS_GITE;
  const activeVarGroups: Array<{ cat: VarCat; label: string }> = mode === 'guesthouse'
    ? [
        { cat: 'client', label: 'Client' },
        { cat: 'booking', label: 'Réservation' },
        { cat: 'chambre', label: 'Chambre' },
        { cat: 'gite', label: 'Établissement' },
      ]
    : [
        { cat: 'client', label: 'Client' },
        { cat: 'booking', label: 'Réservation' },
        { cat: 'gite', label: 'Gîte' },
      ];

  const [activeTab, setActiveTab] = useState<Tab>(() => (TABS as readonly string[]).find(t => t.toLowerCase() === initialTab?.toLowerCase()) as Tab ?? 'Informations');
  const [activeEditorZone, setActiveEditorZone] = useState<EditorZone>('general');
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [showVarSheet, setShowVarSheet] = useState(false);
  const [varQuery, setVarQuery] = useState('');
  const lastRangeRef = useRef<Range | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    giteName: src.name, email: src.email, phone: src.phone,
    address: src.address, city: src.city, zipCode: src.zipCode,
    slug: gite?.slug ?? '',
    capacity: src.capacity.toString(),
    cleaningFee: (gite?.cleaningFee ?? 0).toString(),
    touristTax: src.touristTax.toString(),
    defaultDepositPercentage: (guesthouse?.defaultDepositPercentage ?? 30).toString(),
    mediatorInfo: (guesthouse?.mediatorInfo ?? gite?.mediatorInfo) ?? '',
  });
  const [savedSlug, setSavedSlug] = useState(gite?.slug ?? '');
  const DEFAULT_TEMPLATE = mode === 'guesthouse' ? DEFAULT_GUESTHOUSE_CONTRACT_TEMPLATE : DEFAULT_CONTRACT_TEMPLATE;
  const [contractTemplateGeneral, setContractTemplateGeneral] = useState(
    src.contractTemplateGeneral || DEFAULT_TEMPLATE
  );
  const [contractTemplateHouseRules, setContractTemplateHouseRules] = useState(
    src.contractTemplateHouseRules || ''
  );
  const lastSavedContract = useRef({ general: contractTemplateGeneral, houseRules: contractTemplateHouseRules });
  const contractDirty = contractTemplateGeneral !== lastSavedContract.current.general
    || contractTemplateHouseRules !== lastSavedContract.current.houseRules;
  const [options, setOptions] = useState<GiteOption[]>(gite?.options ?? []);
  const [logoUrl, setLogoUrl] = useState(src.logoUrl || '');
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoDrag, setLogoDrag] = useState(false);
  const settingsSnapshot = JSON.stringify({ form, options, logoUrl });
  const lastSavedSettings = useRef(settingsSnapshot);
  const settingsDirty = settingsSnapshot !== lastSavedSettings.current;
  const anyDirty = settingsDirty || contractDirty;
  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [anyDirty]);
  useEffect(() => {
    if (settingsDirty) setSaved(false);
  }, [settingsDirty]);
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2600);
    return () => clearTimeout(t);
  }, [saved]);
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>('.tab.active');
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [activeTab]);

  useEffect(() => { setOrigin(window.location.origin); }, []);
  const [logoLoading, setLogoLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorGeneralRef = useRef<HTMLDivElement>(null);
  const editorHouseRulesRef = useRef<HTMLDivElement>(null);

  // Initialise les deux éditeurs au premier affichage de l'onglet Contrat
  useEffect(() => {
    if (activeTab !== 'Contrat') return;
    try { document.execCommand('styleWithCSS', false, 'true'); } catch { /* noop */ }
    if (editorGeneralRef.current && !editorGeneralRef.current.dataset.initialized) {
      editorGeneralRef.current.innerHTML = buildEditorHTML(contractTemplateGeneral);
      editorGeneralRef.current.dataset.initialized = 'true';
      applyEditorKinds(editorGeneralRef.current);
    }
    if (editorHouseRulesRef.current && !editorHouseRulesRef.current.dataset.initialized) {
      editorHouseRulesRef.current.innerHTML = buildEditorHTML(contractTemplateHouseRules);
      editorHouseRulesRef.current.dataset.initialized = 'true';
      applyEditorKinds(editorHouseRulesRef.current);
    }
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // Balises obligatoires manquantes dans les Conditions Générales
  const missingMandatoryTags = useMemo(() =>
    activeMandatoryTags.filter(({ key, alternatives }) => {
      if (templateHasVar(contractTemplateGeneral, key)) return false;
      return !(alternatives ?? []).some(alt => templateHasVar(contractTemplateGeneral, alt));
    }),
    [contractTemplateGeneral, activeMandatoryTags]
  );

  const getActiveEditorRef = useCallback(() =>
    activeEditorZone === 'general' ? editorGeneralRef : editorHouseRulesRef,
    [activeEditorZone]
  );

  const handleEditorInput = useCallback((zone: EditorZone) => () => {
    const ref = zone === 'general' ? editorGeneralRef : editorHouseRulesRef;
    if (!ref.current) return;
    if (zone === 'general') setContractTemplateGeneral(readEditorTemplate(ref.current));
    else setContractTemplateHouseRules(readEditorTemplate(ref.current));
    setSaved(false);
    applyEditorKinds(ref.current);
  }, []);

  const handleEditorClick = useCallback((zone: EditorZone) => (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.dataset.del) {
      const chip = target.closest('[data-var]') as HTMLElement | null;
      if (chip) {
        chip.remove();
        handleEditorInput(zone)();
      }
    }
  }, [handleEditorInput]);

  const handleEditorPaste = useCallback((e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const raw = e.clipboardData.getData('text/plain');
    const clean = sanitizePastedText(raw);
    document.execCommand('insertText', false, clean);
  }, []);

  const handleEditorKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    '); }
  }, []);

  const syncActive = useCallback((el: HTMLDivElement) => {
    if (activeEditorZone === 'general') setContractTemplateGeneral(readEditorTemplate(el));
    else setContractTemplateHouseRules(readEditorTemplate(el));
    setSaved(false);
    applyEditorKinds(el);
  }, [activeEditorZone]);

  const exec = useCallback((cmd: string, value?: string) => {
    const el = getActiveEditorRef().current;
    if (!el) return;
    el.focus();
    document.execCommand(cmd, false, value);
    syncActive(el);
  }, [getActiveEditorRef, syncActive]);

  const toggleBullet = useCallback(() => {
    const el = getActiveEditorRef().current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let node: Node | null = sel.getRangeAt(0).startContainer;
    while (node && node !== el && !(node.nodeType === Node.ELEMENT_NODE && ['DIV', 'P'].includes((node as HTMLElement).tagName))) {
      node = node.parentNode;
    }
    if (!node || node === el) return;
    const block = node as HTMLElement;
    if ((block.textContent || '').trimStart().startsWith('-')) {
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const first = walker.nextNode();
      if (first) first.textContent = (first.textContent || '').replace(/^(\s*)-\s?/, '$1');
    } else {
      block.insertBefore(document.createTextNode('- '), block.firstChild);
    }
    syncActive(el);
  }, [getActiveEditorRef, syncActive]);

  const flashChip = useCallback((chip: HTMLElement | null) => {
    if (!chip) return;
    chip.classList.add('chip-flash');
    setTimeout(() => chip.classList.remove('chip-flash'), 700);
  }, []);

  const rememberCaret = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) lastRangeRef.current = sel.getRangeAt(0).cloneRange();
  }, []);

  const insertVariable = useCallback((varName: string) => {
    const el = getActiveEditorRef().current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    // Tapping a tag (palette, bottom sheet) can steal the caret: put it back where the user left it.
    const kept = lastRangeRef.current;
    if (sel && kept && el.contains(kept.commonAncestorContainer)) {
      sel.removeAllRanges(); sel.addRange(kept);
    }
    const chipHTML = makeChipHTML(varName);
    if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const tmp = document.createElement('span');
      tmp.innerHTML = chipHTML;
      const chip = tmp.firstChild!;
      range.insertNode(chip);
      const after = document.createTextNode('​');
      chip.parentNode!.insertBefore(after, chip.nextSibling);
      range.setStart(after, 1); range.setEnd(after, 1);
      sel.removeAllRanges(); sel.addRange(range);
      lastRangeRef.current = range.cloneRange();
      flashChip(chip as HTMLElement);
    } else {
      el.innerHTML += chipHTML;
      flashChip(el.querySelector('[data-var]:last-of-type'));
    }
    if (activeEditorZone === 'general') setContractTemplateGeneral(readEditorTemplate(el));
    else setContractTemplateHouseRules(readEditorTemplate(el));
    setSaved(false);
  }, [activeEditorZone, getActiveEditorRef, flashChip]);

  const handleEditorDrop = useCallback((zone: EditorZone) => (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const varName = e.dataTransfer.getData('text/plain');
    if (!varName || !VAR_LABELS[varName]) return;
    // Switche vers la zone sur laquelle on drop
    setActiveEditorZone(zone);
    const el = zone === 'general' ? editorGeneralRef.current : editorHouseRulesRef.current;
    if (!el) return;
    let range: Range | null = null;
    if (document.caretRangeFromPoint) {
      range = document.caretRangeFromPoint(e.clientX, e.clientY);
    } else {
      const pos = (document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null }).caretPositionFromPoint?.(e.clientX, e.clientY);
      if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); range.collapse(true); }
    }
    if (range && el.contains(range.commonAncestorContainer)) {
      const sel = window.getSelection()!;
      sel.removeAllRanges(); sel.addRange(range);
    }
    // insertVariable lit activeEditorZone — on force via ref direct
    el.focus();
    const sel = window.getSelection();
    const chipHTML = makeChipHTML(varName);
    if (sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      const r = sel.getRangeAt(0);
      r.deleteContents();
      const tmp = document.createElement('span');
      tmp.innerHTML = chipHTML;
      const chip = tmp.firstChild!;
      r.insertNode(chip);
      const after = document.createTextNode('​');
      chip.parentNode!.insertBefore(after, chip.nextSibling);
      r.setStart(after, 1); r.setEnd(after, 1);
      sel.removeAllRanges(); sel.addRange(r);
      flashChip(chip as HTMLElement);
    } else {
      el.innerHTML += chipHTML;
      flashChip(el.querySelector('[data-var]:last-of-type'));
    }
    if (zone === 'general') setContractTemplateGeneral(readEditorTemplate(el));
    else setContractTemplateHouseRules(readEditorTemplate(el));
    setSaved(false);
  }, [flashChip]);

  const handleResetGeneral = useCallback(async () => {
    const ok = await confirmDialog({
      title: 'Revenir au modèle Kordia ?',
      message: 'Vos Conditions Générales seront remplacées par le modèle Kordia. Rien n’est enregistré tant que vous ne cliquez pas sur Enregistrer.',
      confirmLabel: 'Revenir au modèle',
      tone: 'neutral',
      icon: 'reset',
    });
    if (!ok) return;
    setContractTemplateGeneral(DEFAULT_TEMPLATE);
    setSaved(false);
    if (editorGeneralRef.current) editorGeneralRef.current.innerHTML = buildEditorHTML(DEFAULT_TEMPLATE);
  }, []);

  const handleResetHouseRules = useCallback(async () => {
    const ok = await confirmDialog({
      title: 'Effacer le Règlement Intérieur ?',
      message: 'Le texte sera vidé. Rien n’est enregistré tant que vous ne cliquez pas sur Enregistrer.',
      confirmLabel: 'Effacer',
    });
    if (!ok) return;
    setContractTemplateHouseRules('');
    setSaved(false);
    if (editorHouseRulesRef.current) editorHouseRulesRef.current.innerHTML = buildEditorHTML('');
  }, []);

  const set = (k: string, v: string) => { setForm(f => ({ ...f, [k]: v })); setSaved(false); };

  const handleGiteNameChange = (v: string) => {
    set('giteName', v);
    if (!form.slug) {
      const suggested = v.toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (suggested) set('slug', suggested);
    }
  };

  const bookingUrl = form.slug ? `${origin}/book/${form.slug}` : '';
  const savedBookingUrl = savedSlug ? `${origin}/book/${savedSlug}` : '';
  const slugPendingSave = form.slug !== savedSlug;
  const handleCopy = () => {
    if (!savedBookingUrl) return;
    navigator.clipboard?.writeText(savedBookingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const addOption = () => setOptions(o => [...o, { label: '', price: 0 }]);
  const removeOption = (i: number) => setOptions(o => o.filter((_, idx) => idx !== i));
  const updateOption = (i: number, field: 'label' | 'price', value: string) =>
    setOptions(o => o.map((opt, idx) => idx === i ? { ...opt, [field]: field === 'price' ? parseFloat(value) || 0 : value } : opt));

  const uploadLogo = async (file: File) => {
    setLogoError(null);
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { setLogoError('Format non pris en charge : utilisez PNG, JPG ou WEBP.'); return; }
    if (file.size > 2 * 1024 * 1024) { setLogoError('Image trop lourde : 2 Mo maximum.'); return; }
    setLogoLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (res.ok) { const { url } = await res.json(); setLogoUrl(url); setSaved(false); }
      else { const d = await res.json().catch(() => ({})); setLogoError(d.error ?? "L'envoi du logo a échoué. Réessayez."); }
    } catch { setLogoError("L'envoi du logo a échoué. Vérifiez votre connexion."); }
    finally { setLogoLoading(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadLogo(file);
  };
  const logoDropProps = {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setLogoDrag(true); },
    onDragLeave: () => setLogoDrag(false),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); setLogoDrag(false); const f = e.dataTransfer.files?.[0]; if (f) uploadLogo(f); },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setSaved(false); setSaveError(null);
    try {
      let res: Response;
      if (mode === 'guesthouse') {
        res = await fetch(`/api/guesthouse/${src.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.giteName,
            email: form.email, phone: form.phone,
            address: form.address, city: form.city, zipCode: form.zipCode,
            capacity: form.capacity, touristTax: form.touristTax,
            defaultDepositPercentage: form.defaultDepositPercentage,
            mediatorInfo: form.mediatorInfo.trim() ? form.mediatorInfo.trim() : null,
            contractTemplateGeneral, contractTemplateHouseRules, logoUrl,
          }),
        });
      } else {
        res = await fetch('/api/etablissement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            giteId: src.id, ...form,
            mediatorInfo: form.mediatorInfo,
            contractTemplateGeneral, contractTemplateHouseRules, options, logoUrl,
          }),
        });
      }
      if (res.ok) { lastSavedContract.current = { general: contractTemplateGeneral, houseRules: contractTemplateHouseRules }; lastSavedSettings.current = settingsSnapshot; setSaved(true); setSavedSlug(form.slug); }
      else { const d = await res.json().catch(() => ({})); setSaveError(d.error ?? "L'enregistrement a échoué. Vos modifications sont toujours là, réessayez."); }
    } catch {
      setSaveError("Connexion perdue. Vos modifications sont toujours là, réessayez.");
    } finally { setLoading(false); }
  };

  const previewVars = buildPreviewVars(form);
  const previewLineModels = parseStored(mergeTemplates(contractTemplateGeneral, contractTemplateHouseRules));

  const previewBody = (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '8px', borderBottom: '0.5px solid #CEC8BF', marginBottom: '8px' }}>
        <div style={{ width: '50px', height: '20px', backgroundColor: '#EDE8E1', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '6px', color: 'var(--k-ink-2)' }}>LOGO</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '8.5px', fontWeight: 700, color: 'var(--k-ink)', margin: '0 0 1px' }}>{form.giteName || 'Nom du gîte'}</p>
          <p style={{ fontSize: '7px', color: 'var(--k-ink-2)', margin: 0, lineHeight: 1.4 }}>{form.address || 'Adresse'}<br />{form.city || 'Ville'}</p>
        </div>
      </div>
      <p style={{ fontSize: '8.5px', fontWeight: 700, textAlign: 'center', letterSpacing: '0.8px', color: 'var(--k-ink)', margin: '0 0 2px' }}>CONTRAT DE LOCATION SAISONNIÈRE</p>
      <p style={{ fontSize: '7px', textAlign: 'center', color: 'var(--k-ink-2)', margin: '0 0 8px' }}>Établi le {EXAMPLE_DATA.date_du_jour}</p>
      {previewLineModels.map((line, i) => <PreviewLine key={i} line={line} vars={previewVars} />)}
    </>
  );

  const showSaveDock = activeTab !== 'Contrat' && activeTab !== 'Documents' && activeTab !== 'iCal' && activeTab !== 'Chambres'
    && (settingsDirty || loading || saved || !!saveError);
  const SaveDock = () => (
    <div className={`etab-dock${showSaveDock ? ' is-on' : ''}`} aria-hidden={!showSaveDock}>
      <div className="etab-dock-inner" role="status">
        <span className={`etab-dock-dot${saveError ? ' is-err' : saved && !settingsDirty ? ' is-ok' : ''}`} />
        <span className="etab-dock-text">
          {saveError ? saveError
            : loading ? 'Enregistrement…'
            : saved && !settingsDirty ? 'Modifications enregistrées'
            : 'Modifications non enregistrées'}
        </span>
        {settingsDirty && (
          <button type="submit" disabled={loading} className="etab-dock-btn" tabIndex={showSaveDock ? 0 : -1}>
            {loading ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        )}
      </div>
    </div>
  );

  const isChambresTab = activeTab === 'Chambres' && mode === 'guesthouse' && guesthouse;

  return (
    <div className="etab-form">

      {/* TABS */}
      <div className="tabs etab-tabs" ref={tabsRef} role="tablist">
        {TABS.map(tab => (
          <button key={tab} type="button" role="tab" data-tour={`tab-${tab}`} aria-selected={activeTab === tab} className={`tab${activeTab === tab ? ' active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </div>

      {/* Chambres tab renders outside the form to avoid nested-form HTML issue */}
      {isChambresTab && (
        <div className="etab-wrap">
          <RoomsManager guesthouseId={guesthouse!.id} guesthouseSlug={guesthouse!.slug ?? null} initialRooms={guesthouse!.rooms} />
        </div>
      )}

      {!isChambresTab && <form onSubmit={handleSubmit}>

      {/* ═══ INFORMATIONS ═══ */}
      {activeTab === 'Informations' && (
        <div className="etab-wrap">

          {mode === 'gite' && <div className="booking-card">
            <div className="booking-card-header">
              <div className="booking-card-icon">
                <CheckCircle size={16} strokeWidth={1.4} color="#7F77DD" />
              </div>
              <div>
                <div className="booking-card-title">Formulaire de réservation client</div>
                <div className="booking-card-desc">
                  Partagez ce lien sur votre site, par email ou sur vos réseaux. Vos futurs locataires remplissent leurs dates et coordonnées — vous recevez une notification et validez la réservation depuis votre tableau de bord.
                </div>
              </div>
            </div>

            {bookingUrl ? (
              <div className="booking-card-link">
                <div className="booking-card-url">
                  <LinkIcon size={12} strokeWidth={1.4} style={{ flexShrink: 0, color: 'var(--k-brand-text)' }} />
                  <span>{bookingUrl}</span>
                </div>
                <div className="booking-card-actions">
                  <button type="button" className="lb-btn ghost" onClick={handleCopy} disabled={slugPendingSave || !savedSlug}>
                    {copied ? (
                      <>
                        <Check size={12} strokeWidth={1.4} color="#689D71" />
                        Copié !
                      </>
                    ) : (
                      <>
                        <Copy size={12} strokeWidth={1.4} />
                        Copier le lien
                      </>
                    )}
                  </button>
                  {slugPendingSave || !savedSlug ? (
                    <span className="lb-btn primary" style={{ opacity: 0.5, cursor: 'not-allowed' }} aria-disabled="true">
                      <ExternalLink size={12} strokeWidth={1.4} color="#fff" />
                      Voir la page
                    </span>
                  ) : (
                    <a href={`/book/${savedSlug}`} target="_blank" rel="noreferrer" className="lb-btn primary">
                      <ExternalLink size={12} strokeWidth={1.4} color="#fff" />
                      Voir la page
                    </a>
                  )}
                </div>
                {slugPendingSave && (
                  <div className="booking-card-pending">
                    <Clock size={12} strokeWidth={1.4} color="#D97706" />
                    Sauvegardez pour activer ce nouveau lien.
                  </div>
                )}
              </div>
            ) : (
              <div className="booking-card-empty">
                <Clock size={14} strokeWidth={1.4} color="#A3A3A0" />
                Définissez un identifiant ci-dessous pour générer votre lien de réservation.
              </div>
            )}
          </div>}

          <div className="form-card">
            <div className="form-card-title">
              <Home size={14} strokeWidth={1.4} />
              {mode === 'guesthouse' ? "Votre maison d'hôtes" : "Votre gîte"}
            </div>
            <div className="form-group">
              <label className="form-label">{mode === 'guesthouse' ? "Nom de l'établissement" : "Nom du gîte"} <span className="req">*</span></label>
              <input required className="form-input" type="text" value={form.giteName} onChange={e => handleGiteNameChange(e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email de contact <span className="req">*</span></label>
                <input required className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input className="form-input" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
            </div>
            {mode === 'gite' && (
              <div className="form-group">
                <label className="form-label">Identifiant de votre page de réservation <span className="req">*</span></label>
                <div className="form-prefix">
                  <span className="form-prefix-text">/book/</span>
                  <input
                    required className="form-input" type="text"
                    placeholder="mon-gite"
                    value={form.slug}
                    onChange={e => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                  />
                </div>
                <div className="form-hint">
                  Cet identifiant unique apparaît dans l&apos;URL partagée à vos clients. Choisissez quelque chose de court et mémorisable, ex. <em>les-3-epices</em>.
                </div>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Adresse</label>
              <input className="form-input" type="text" value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Ville</label>
                <input className="form-input" type="text" value={form.city} onChange={e => set('city', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Code postal</label>
                <input className="form-input" type="text" value={form.zipCode} onChange={e => set('zipCode', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="form-card">
            <div className="form-card-title">
              <Clock size={14} strokeWidth={1.4} />
              {mode === 'guesthouse' ? 'Tarifs et conditions par défaut' : 'Tarifs par défaut'}
            </div>
            {mode === 'gite' ? (
              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Capacité (personnes)</label>
                  <input className="form-input" type="number" value={form.capacity} onChange={e => set('capacity', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Frais de ménage (€)</label>
                  <input className="form-input" type="number" step="0.01" value={form.cleaningFee} onChange={e => set('cleaningFee', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Taxe de séjour (€/nuit/pers.)</label>
                  <input className="form-input" type="number" step="0.01" value={form.touristTax} onChange={e => set('touristTax', e.target.value)} />
                </div>
              </div>
            ) : (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Capacité max (personnes)</label>
                    <input className="form-input" type="number" value={form.capacity} onChange={e => set('capacity', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Taxe de séjour (€/adulte/nuit)</label>
                    <input className="form-input" type="number" step="0.01" value={form.touristTax} onChange={e => set('touristTax', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Acompte par défaut (%)</label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={form.defaultDepositPercentage}
                    onChange={e => set('defaultDepositPercentage', e.target.value)}
                  />
                  <div className="form-hint">
                    L&apos;acompte sera calculé automatiquement sur le prix des nuitées (hors repas).
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="form-card">
            <div className="form-card-title">
              <AlertTriangle size={14} strokeWidth={1.4} />
              Médiateur de la consommation
            </div>
              <p style={{ fontSize: '13px', color: 'var(--ink)', marginBottom: '6px', lineHeight: 1.5 }}>
                <strong>Mention obligatoire pour tout gérant professionnel</strong> (immatriculé au RCS / disposant d&apos;un SIRET).
              </p>
              <p style={{ fontSize: '12px', color: 'var(--ink-lighter)', marginBottom: '16px', lineHeight: 1.5 }}>
                L&apos;article L.612-1 du Code de la consommation impose à tout professionnel d&apos;indiquer dans ses
                contrats les coordonnées d&apos;un médiateur de la consommation agréé, vers lequel le client peut se
                tourner gratuitement en cas de litige. Si vous renseignez ce champ, l&apos;information sera
                automatiquement insérée dans vos contrats ; laissé vide, aucun article médiateur n&apos;est ajouté.
              </p>
              <div className="form-group">
                <label className="form-label">Coordonnées du médiateur</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder="Ex. AME CONSO — 11 place Dauphine, 75001 Paris — www.mediationconso-ame.com"
                  value={form.mediatorInfo}
                  onChange={e => set('mediatorInfo', e.target.value)}
                />
              <div className="form-hint">
                Indiquez le nom de l&apos;organisme, son adresse et son site web (ou tout autre moyen de contact).
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ═══ OPTIONS ═══ */}
      {activeTab === 'Options' && mode === 'gite' && (
        <div className="etab-wrap">
          <div className="form-card">
            <div className="form-card-title">
              <CheckCircle size={14} strokeWidth={1.4} />
              Options proposées aux clients
            </div>
            <p style={{ fontSize: '13px', color: 'var(--ink-lighter)', marginBottom: '16px' }}>Ces options seront disponibles sur votre page de réservation client.</p>
            {options.length === 0 && (
              <p style={{ fontSize: '13px', color: 'var(--ink-lighter)', fontStyle: 'italic', padding: '12px 0' }}>Aucune option configurée.</p>
            )}
            {options.map((opt, i) => (
              <div key={i} className="option-row">
                <input type="text" className="option-name" placeholder="Nom de l'option..." value={opt.label} onChange={e => updateOption(i, 'label', e.target.value)} />
                <input type="number" className="option-price" min="0" step="0.01" placeholder="Gratuit" value={opt.price === 0 ? '' : String(opt.price)} onChange={e => updateOption(i, 'price', e.target.value)} />
                <span className="option-unit">€</span>
                <button type="button" className="option-del" onClick={() => removeOption(i)} title="Supprimer" aria-label="Supprimer">
                  <Trash2 size={14} strokeWidth={1.4} />
                </button>
              </div>
            ))}
            <button type="button" className="add-btn" onClick={addOption}>
              <Plus size={12} strokeWidth={1.4} />
              Ajouter une option
            </button>
          </div>
        </div>
      )}

      {/* ═══ CONTRAT ═══ */}
      {activeTab === 'Contrat' && (() => {
        const q = varQuery.trim().toLowerCase();
        const mandatoryDone = activeMandatoryTags.length - missingMandatoryTags.length;
        const palette = (onPick?: () => void) => (
          <>
            <div className="ce-search">
              <Search size={15} strokeWidth={1.8} />
              <input
                type="search"
                value={varQuery}
                onChange={e => setVarQuery(e.target.value)}
                placeholder="Rechercher une balise"
                aria-label="Rechercher une balise"
              />
            </div>
            <div className="ce-groups">
              {activeVarGroups.map(group => {
                const items = activeVariables.filter(([, label, cat]) => cat === group.cat && (!q || label.toLowerCase().includes(q)));
                if (items.length === 0) return null;
                return (
                  <div key={group.cat} className="ce-group">
                    <div className="ce-group-label">{group.label}</div>
                    <div className="ce-chips">
                      {items.map(([v, label, cat]) => {
                        const varName = v.slice(2, -2);
                        const isMissing = missingMandatoryTags.some(t => t.key === varName);
                        return (
                          <button
                            key={v}
                            type="button"
                            className={`ce-chip kv-${cat}${isMissing ? ' missing' : ''}`}
                            draggable
                            onMouseDown={e => e.preventDefault()}
                            onDragStart={e => e.dataTransfer.setData('text/plain', varName)}
                            onClick={() => { insertVariable(varName); onPick?.(); }}
                            title={isMissing ? 'Balise obligatoire absente du contrat' : 'Insérer au curseur'}
                          >
                            <i />
                            {label}
                            {isMissing && <AlertTriangle size={11} strokeWidth={2} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        );
        const syncFromDom = () => {
          if (editorGeneralRef.current) setContractTemplateGeneral(readEditorTemplate(editorGeneralRef.current));
          if (editorHouseRulesRef.current) setContractTemplateHouseRules(readEditorTemplate(editorHouseRulesRef.current));
        };
        return (
        <div className="ce">
          <div className="ce-bar">
            <div className="segmented ce-zones" role="tablist" aria-label="Partie du contrat">
              <button type="button" role="tab" aria-selected={activeEditorZone === 'general'} className={`segmented-item${activeEditorZone === 'general' ? ' active' : ''}`} onClick={() => setActiveEditorZone('general')}>
                Conditions générales
              </button>
              <button type="button" role="tab" aria-selected={activeEditorZone === 'houseRules'} className={`segmented-item${activeEditorZone === 'houseRules' ? ' active' : ''}`} onClick={() => setActiveEditorZone('houseRules')}>
                Règlement intérieur
              </button>
            </div>

            <div className="ce-tools" onMouseDown={e => e.preventDefault()}>
              <button type="button" className="ce-tool ce-desk" title="Annuler" aria-label="Annuler" onClick={() => exec('undo')}><Undo2 size={16} strokeWidth={1.8} /></button>
              <button type="button" className="ce-tool ce-desk" title="Rétablir" aria-label="Rétablir" onClick={() => exec('redo')}><Redo2 size={16} strokeWidth={1.8} /></button>
              <span className="ce-sep ce-desk" />
              <button type="button" className="ce-tool" title="Gras" aria-label="Gras" onClick={() => exec('bold')}><Bold size={16} strokeWidth={2.2} /></button>
              <button type="button" className="ce-tool" title="Italique" aria-label="Italique" onClick={() => exec('italic')}><Italic size={16} strokeWidth={2} /></button>
              <button type="button" className="ce-tool" title="Souligné" aria-label="Souligné" onClick={() => exec('underline')}><Underline size={16} strokeWidth={2} /></button>
              <button type="button" className="ce-tool" title="Liste à puces" aria-label="Liste à puces" onClick={toggleBullet}><List size={17} strokeWidth={2} /></button>
              <span className="ce-sep" />
              <button type="button" className="ce-tool ce-tags-btn" onClick={() => { rememberCaret(); setShowVarSheet(true); }}>
                <Braces size={15} strokeWidth={2} />
                Balise
              </button>
            </div>

            <div className="ce-actions">
              <span className={`ce-status${saveError ? ' dirty' : contractDirty ? ' dirty' : saved ? ' ok' : ''}`} aria-live="polite" title={saveError ?? undefined}>
                {saveError ? 'Échec, réessayez' : contractDirty ? 'Non enregistré' : saved ? 'Enregistré' : ''}
              </span>
              <button type="button" className="ce-tool ce-preview" title="Aperçu du contrat" aria-label="Aperçu du contrat" onClick={() => { syncFromDom(); setShowMobilePreview(true); }}>
                <Eye size={17} strokeWidth={1.8} />
                <span>Aperçu</span>
              </button>
              <button type="submit" disabled={loading} className="btn btn-violet ce-save">
                {loading ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className={`btn btn-violet ce-fab${contractDirty ? ' dirty' : ''}`}>
            {loading ? 'Enregistrement…' : saved && !contractDirty ? <><Check size={16} strokeWidth={2.4} />Enregistré</> : 'Enregistrer'}
          </button>

          {missingMandatoryTags.length > 0 && (
            <div className="ce-alert" role="status">
              <AlertTriangle size={16} strokeWidth={2} />
              <div>
                <strong>Il manque {missingMandatoryTags.length} balise{missingMandatoryTags.length > 1 ? 's' : ''} obligatoire{missingMandatoryTags.length > 1 ? 's' : ''} dans les conditions générales.</strong>
                <span>Le contrat généré serait incomplet. Touchez une balise pour l&apos;ajouter au curseur :</span>
                <div className="ce-alert-chips">
                  {missingMandatoryTags.map(t => (
                    <button key={t.key} type="button" className={`ce-chip kv-${VAR_CATEGORY[t.key] ?? 'client'}`} onMouseDown={e => e.preventDefault()} onClick={() => { setActiveEditorZone('general'); insertVariable(t.key); }}>
                      <i />{t.label}<Plus size={12} strokeWidth={2.2} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="ce-body">
            <div className="ce-doc">
              {activeEditorZone === 'houseRules' && (
                <p className="ce-zone-desc">
                  Vos règles propres (ménage, piscine, animaux, horaires…). Ce texte est ajouté à la suite des conditions générales dans le PDF.
                </p>
              )}
              <div className="ce-paper">
                <div
                  ref={editorGeneralRef}
                  contentEditable
                  suppressContentEditableWarning
                  className="contract-editor"
                  aria-label="Conditions générales"
                  style={{ display: activeEditorZone === 'general' ? undefined : 'none' }}
                  onInput={handleEditorInput('general')}
                  onClick={handleEditorClick('general')}
                  onFocus={() => setActiveEditorZone('general')}
                  onSelect={rememberCaret}
                  onPaste={handleEditorPaste}
                  onKeyDown={handleEditorKeyDown}
                  onDrop={handleEditorDrop('general')}
                  onDragOver={e => e.preventDefault()}
                />
                <div
                  ref={editorHouseRulesRef}
                  contentEditable
                  suppressContentEditableWarning
                  className="contract-editor"
                  aria-label="Règlement intérieur"
                  data-placeholder="Écrivez ici le règlement intérieur de votre hébergement…"
                  style={{ display: activeEditorZone === 'houseRules' ? undefined : 'none' }}
                  onInput={handleEditorInput('houseRules')}
                  onClick={handleEditorClick('houseRules')}
                  onFocus={() => setActiveEditorZone('houseRules')}
                  onSelect={rememberCaret}
                  onPaste={handleEditorPaste}
                  onKeyDown={handleEditorKeyDown}
                  onDrop={handleEditorDrop('houseRules')}
                  onDragOver={e => e.preventDefault()}
                />
              </div>
              <div className="ce-doc-foot">
                {activeEditorZone === 'general' ? (
                  <button type="button" className="ce-link" onClick={handleResetGeneral}><RotateCcw size={13} strokeWidth={2} />Revenir au modèle Kordia</button>
                ) : (
                  <button type="button" className="ce-link" onClick={handleResetHouseRules}><Trash2 size={13} strokeWidth={2} />Effacer le règlement intérieur</button>
                )}
              </div>
            </div>

            <aside className="ce-palette" aria-label="Balises dynamiques">
              <div className="ce-palette-head">
                <div>
                  <div className="ce-palette-title"><Braces size={15} strokeWidth={2} />Balises</div>
                  <div className="ce-palette-sub">Remplacées par les vraies infos de chaque réservation.</div>
                </div>
                <span className={`ce-progress${missingMandatoryTags.length ? ' warn' : ''}`} title="Balises obligatoires présentes">
                  {missingMandatoryTags.length ? <AlertTriangle size={12} strokeWidth={2.2} /> : <Check size={12} strokeWidth={2.6} />}
                  {mandatoryDone}/{activeMandatoryTags.length}
                </span>
              </div>
              {palette()}
              <p className="ce-palette-hint">Cliquez pour insérer au curseur, ou glissez une balise dans le texte.</p>
            </aside>
          </div>

          {showVarSheet && (
            <div className="ce-sheet-wrap" onClick={() => setShowVarSheet(false)}>
              <div className="ce-sheet" role="dialog" aria-modal="true" aria-label="Insérer une balise" onClick={e => e.stopPropagation()}>
                <div className="ce-grabber" />
                <div className="ce-sheet-head">
                  <strong>Insérer une balise</strong>
                  <button type="button" className="ce-sheet-close" onClick={() => setShowVarSheet(false)} aria-label="Fermer"><X size={16} strokeWidth={2} /></button>
                </div>
                {palette(() => setShowVarSheet(false))}
              </div>
            </div>
          )}

          {showMobilePreview && (
            <div className="preview-modal-overlay" onClick={() => setShowMobilePreview(false)}>
              <div className="preview-modal-dialog" onClick={e => e.stopPropagation()}>
                <div className="cp-header">
                  <span>Aperçu</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="cp-sub">avec des données d&apos;exemple</span>
                    <button type="button" className="mobile-preview-close" onClick={() => setShowMobilePreview(false)} aria-label="Fermer l'aperçu">
                      <X size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <div className="cp-body">
                  {previewBody}
                </div>
              </div>
            </div>
          )}
        </div>
        );
      })()}

      {/* ═══ LOGO ═══ */}
      {activeTab === 'Logo' && (
        <div className="etab-wrap">
          <div className="form-card">
            <div className="form-card-title">
              <Image size={14} strokeWidth={1.4} />
              {mode === 'guesthouse' ? "Logo de l'établissement" : "Logo du gîte"}
            </div>
            <p style={{ fontSize: '13px', color: 'var(--ink-lighter)', marginBottom: '16px' }}>
              Votre logo apparaît en haut de vos contrats PDF et des emails envoyés à vos locataires. Un logo carré ou horizontal sur fond clair rend le mieux.
            </p>
            {logoUrl ? (
              <div className={`logo-preview${logoDrag ? ' is-drag' : ''}`} {...logoDropProps}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="Logo" />
                <div className="logo-preview-info">
                  <p className="logo-preview-label">Logo actuel</p>
                  <div className="logo-preview-actions">
                    <button type="button" className="btn btn-outline" style={{ fontSize: '12px', padding: '6px 14px' }} disabled={logoLoading} onClick={() => fileInputRef.current?.click()}>
                      {logoLoading ? 'Chargement...' : 'Remplacer'}
                    </button>
                    <button type="button" className="btn btn-danger" style={{ fontSize: '12px', padding: '6px 14px' }} onClick={() => { setLogoUrl(''); setSaved(false); }}>
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={`upload-zone${logoDrag ? ' is-drag' : ''}`} role="button" tabIndex={0} onClick={() => fileInputRef.current?.click()} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }} {...logoDropProps}>
                <div className="upload-zone-icon">
                  <Upload size={24} strokeWidth={1.5} color="#A3A3A0" />
                </div>
                <div className="upload-zone-text">{logoLoading ? 'Chargement...' : 'Cliquez ou glissez votre logo ici'}</div>
                <div className="upload-zone-hint">PNG, JPG ou WEBP — 2 Mo max</div>
              </div>
            )}
            {logoError && <p className="etab-inline-err">{logoError}</p>}
            {logoUrl !== JSON.parse(lastSavedSettings.current).logoUrl && !logoError && <p className="form-hint">Pensez à enregistrer pour appliquer ce logo.</p>}
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }} onChange={handleLogoChange} />
          </div>
        </div>
      )}

      <SaveDock />
      </form>}

      {activeTab === 'Documents' && (
        <div className="etab-wrap">
          {mode === 'guesthouse'
            ? <DocumentsTab guesthouseId={src.id} initialDocs={src.documents} />
            : <DocumentsTab giteId={src.id} initialDocs={src.documents} />}
        </div>
      )}

      {activeTab === 'iCal' && (
        <div className="etab-wrap">
          {mode === 'guesthouse'
            ? <IcalTab guesthouseId={src.id} rooms={guesthouse!.rooms} />
            : <IcalTab giteId={src.id} />}
        </div>
      )}

      {activeTab === 'Informations' && dangerZone && <div className="etab-wrap etab-danger">{dangerZone}</div>}

    </div>
  );
}
