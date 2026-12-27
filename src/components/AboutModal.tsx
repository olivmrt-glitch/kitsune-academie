import React, { useState, useEffect } from 'react';
import packageJson from '../../package.json';
import { CURRICULUM_COMPETENCES } from '../data/curriculumReferentiel';
import {
  ABOUT_TABS,
  ABOUT_PHILOSOPHY_CARDS,
  ABOUT_WORKFLOW_STEPS,
  ABOUT_REFERENCES_CARDS,
  ABOUT_PRIVACY_ITEMS,
  AboutTabId,
} from '../data/tutorialsContent';
import {
  Info,
  Sparkles,
  Workflow,
  BookOpen,
  ShieldCheck,
  X,
  ArrowRight,
  HardDrive,
  Wifi,
  Users,
  Lock,
  CheckCircle2,
} from 'lucide-react';

export interface AboutModalProps {
  zenAnimations?: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  zenAnimations = false,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<AboutTabId>('philosophy');
  const appVersion = packageJson.version || '1.4.0';
  const totalAttendus = CURRICULUM_COMPETENCES.length;

  // Navigation clavier accessible : Échap pour fermer, Flèches gauche/droite pour changer d'onglet
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const idx = ABOUT_TABS.findIndex((t) => t.id === activeTab);
        if (idx === -1) return;
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + delta + ABOUT_TABS.length) % ABOUT_TABS.length;
        e.preventDefault();
        setActiveTab(ABOUT_TABS[nextIdx].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [activeTab, onClose]);

  const getTabIcon = (id: AboutTabId) => {
    switch (id) {
      case 'philosophy':
        return <Sparkles className="w-4 h-4 flex-shrink-0" />;
      case 'how_it_works':
        return <Workflow className="w-4 h-4 flex-shrink-0" />;
      case 'references':
        return <BookOpen className="w-4 h-4 flex-shrink-0" />;
      case 'privacy_project':
        return <ShieldCheck className="w-4 h-4 flex-shrink-0" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      className="fixed inset-0 z-[60] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[90dvh] ${
          zenAnimations ? '' : 'animate-scale-up'
        }`}
      >
        {/* EN-TÊTE */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/25 border border-indigo-400/30 flex items-center justify-center text-indigo-200 flex-shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="about-modal-title" className="text-base sm:text-lg font-black leading-tight">
                  À propos de Kitsune Académie
                </h2>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-indigo-100">
                  v{appVersion}
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">
                Méthodologie pédagogique, fonctionnement réel et architecture 100 % locale
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre À propos"
            className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors flex-shrink-0"
          >
            <span className="hidden sm:inline">Fermer</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* NAVIGATION INTERNE PAR 4 ONGLETS */}
        <div
          role="tablist"
          aria-label="Sections À propos"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-2.5 bg-slate-50 border-b border-slate-200 shrink-0"
        >
          {ABOUT_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 border transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {getTabIcon(tab.id)}
                <span className="truncate sm:hidden">{tab.shortLabel}</span>
                <span className="truncate hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* CONTENU DE L'ONGLET ACTIF */}
        <div className="p-4 sm:p-5 flex-1 overflow-y-auto">
          {/* ONGLET 1 : UTILITÉ & PHILOSOPHIE */}
          {activeTab === 'philosophy' && (
            <div className="flex flex-col gap-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-indigo-950">
                    Un compagnon d’entraînement quotidien du CE1 à la 3ème
                  </h3>
                  <p className="text-xs sm:text-sm text-indigo-900/80 mt-0.5">
                    Pensé pour transformer 10 minutes de pratique par jour en progrès durables, sans pression ni compétition stérile.
                  </p>
                </div>
                <span className="self-start sm:self-center text-xs font-black px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-800 whitespace-nowrap">
                  8 niveaux · {totalAttendus} attendus
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ABOUT_PHILOSOPHY_CARDS.map((card) => (
                  <div
                    key={card.title}
                    className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1.5 shadow-sm"
                  >
                    <span className="self-start text-[11px] font-black uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-800">
                      {card.badge}
                    </span>
                    <h4 className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                      {card.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ONGLET 2 : COMMENT ÇA FONCTIONNE */}
          {activeTab === 'how_it_works' && (
            <div className="flex flex-col gap-3.5">
              <p className="text-xs sm:text-sm text-slate-600">
                Parcours réel d’une notion dans Kitsune Académie, de sa première rencontre jusqu’à son ancrage en mémoire longue :
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {ABOUT_WORKFLOW_STEPS.map((item, idx) => (
                  <div
                    key={item.step}
                    className="bg-slate-50/80 border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-black">
                          {item.step}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                          {item.tag}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900">{item.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                    </div>
                    {idx < ABOUT_WORKFLOW_STEPS.length - 1 && (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 pt-1">
                        <span>Étape suivante</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ONGLET 3 : RÉFÉRENCES MÉTHODOLOGIQUES & PÉDAGOGIE */}
          {activeTab === 'references' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ABOUT_REFERENCES_CARDS.map((ref) => (
                <div
                  key={ref.title}
                  className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 shadow-sm"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-black uppercase tracking-wide text-indigo-700">
                      {ref.category}
                    </span>
                    <h4 className="text-sm sm:text-base font-black text-slate-900">
                      {ref.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {ref.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ref.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ONGLET 4 : DONNÉES, SÉCURITÉ & PROJET */}
          {activeTab === 'privacy_project' && (
            <div className="flex flex-col gap-3.5">
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-emerald-700 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-black text-emerald-950">
                      Architecture 100 % locale &amp; respectueuse de la vie privée
                    </h3>
                    <p className="text-xs text-emerald-900/80">
                      Aucune donnée scolaire ou personnelle ne quitte votre domicile.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black px-3 py-1 rounded-xl bg-white border border-emerald-200 text-emerald-800">
                  Kitsune Académie v{appVersion}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ABOUT_PRIVACY_ITEMS.map((item, idx) => {
                  const icons = [
                    <ShieldCheck key="0" className="w-4 h-4 text-emerald-600" />,
                    <Users key="1" className="w-4 h-4 text-indigo-600" />,
                    <HardDrive key="2" className="w-4 h-4 text-slate-700" />,
                    <Wifi key="3" className="w-4 h-4 text-teal-600" />,
                  ];
                  return (
                    <div
                      key={item.title}
                      className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                          {icons[idx]}
                        </span>
                        <h4 className="text-sm font-black text-slate-900">{item.title}</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 px-1">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Version installée : v{appVersion} • {totalAttendus} attendus officiels CE1 → 3ème</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">kitsune_state.json</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
