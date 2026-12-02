import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, EyeOff, MapPin, ShieldCheck, Hand, Ban, Sparkles } from 'lucide-react';
import { useTranslation, LANGUAGES } from '@/lib/i18n.jsx';
import { useAuth } from '@/contexts/AuthContext';
import { getCities, getPublicEvents } from '@/lib/apiClient';
import { fmtShort } from '@/lib/guestUtils';

const LangPicker = () => {
  const { language, setLanguage } = useTranslation();
  return (
    <div className="flex items-center gap-1 rounded-full border border-border bg-card/60 p-0.5 text-[11px] tracking-widest" role="group" aria-label="Language">
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          onClick={() => setLanguage(l.code)}
          aria-pressed={language === l.code}
          title={l.label}
          className={`min-h-[32px] rounded-full px-2.5 py-1 transition ${language === l.code ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
};

const HomePage = () => {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const { isUserAuthenticated, isAdminAuthenticated } = useAuth();

  const [cities, setCities] = useState([]);
  const [city, setCity] = useState('');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAdminAuthenticated) navigate('/host', { replace: true });
    else if (isUserAuthenticated) navigate('/tonight', { replace: true });
  }, [isUserAuthenticated, isAdminAuthenticated, navigate]);

  useEffect(() => { getCities().then(setCities).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    getPublicEvents(city || undefined)
      .then((d) => setEvents(Array.isArray(d) ? d : []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [city]);

  const trust = [
    [ShieldCheck, t('land.trust_1')],
    [Hand, t('land.trust_2')],
    [EyeOff, t('land.trust_3')],
    [Ban, t('land.trust_4')],
  ];
  const steps = [
    [t('land.how_1_t'), t('land.how_1')],
    [t('land.how_2_t'), t('land.how_2')],
    [t('land.how_3_t'), t('land.how_3')],
  ];

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Mucho Gusto Xo · By invitation only</title>
        <meta name="description" content={t('land.sub')} />
      </Helmet>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <span className="font-display text-lg tracking-wide mg-gold sm:text-xl">Mucho Gusto Xo</span>
        <div className="flex items-center gap-2 text-sm sm:gap-4">
          <LangPicker />
          <Link to="/login" className="text-muted-foreground hover:text-foreground">{t('auth.signin')}</Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-24 px-4 pb-16 pt-10 sm:px-6">
        {/* Hero: the invitation itself */}
        <motion.section
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mg-ticket mg-glow mx-auto max-w-3xl px-6 py-14 text-center sm:px-14 sm:py-20"
        >
          <p className="mg-eyebrow">{t('land.eyebrow')}</p>
          <div className="mx-auto my-6 mg-hairline" />
          <h1 className="text-4xl leading-[1.08] sm:text-6xl">
            <span className="mg-gold">{t('land.title')}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">{t('land.sub')}</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <button onClick={() => navigate('/signup')} className="mg-btn !px-9 !py-4 text-base">
              {t('land.join')}<ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => navigate('/login')} className="mg-btn-ghost !px-9 !py-4 text-base">{t('land.login')}</button>
          </div>
          <p className="mx-auto mt-8 max-w-md text-xs leading-relaxed text-muted-foreground/90">{t('land.cost')}</p>
        </motion.section>

        {/* How it works */}
        <section className="space-y-10">
          <div className="text-center">
            <p className="mg-eyebrow">{t('land.how_title')}</p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-3">
            {steps.map(([title, body], i) => (
              <li key={i} className="mg-card space-y-3 p-6">
                <span className="font-display text-3xl mg-gold">0{i + 1}</span>
                <h3 className="text-xl">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Upcoming */}
        <section className="space-y-6">
          <div className="space-y-4 text-center">
            <h2 className="text-3xl">{t('land.on')}</h2>
            {cities.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t('land.pick_city')}>
                {[{ slug: '', name: t('land.all') }, ...cities].map((c) => (
                  <button
                    key={c.slug || 'all'}
                    onClick={() => setCity(c.slug)}
                    aria-pressed={city === c.slug}
                    className={`rounded-full border px-4 py-1.5 text-sm transition ${city === c.slug ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground'}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="mg-card h-36 animate-pulse" />)}</div>
          ) : events.length === 0 ? (
            <div className="mg-card mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
              <Sparkles className="h-6 w-6 text-primary" />
              <p className="text-sm text-muted-foreground">{t('land.none')}</p>
              <button onClick={() => navigate('/signup')} className="mg-btn">{t('land.join')}<ArrowRight className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 6).map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => (ev.share_token ? navigate(`/e/${ev.share_token}`) : navigate('/signup'))}
                  className="mg-card mg-card-hover space-y-2 p-6 text-left"
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-primary">{fmtShort(ev.date, language)}{ev.time ? ` · ${ev.time}` : ''}</p>
                  <h3 className="text-xl">{ev.name}</h3>
                  {(ev.location || ev.city_name) && (
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />{[ev.location, ev.city_name].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1 pt-1 text-xs text-primary">{t('land.view')}<ArrowRight className="h-3 w-3" /></span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Card holders */}
        <section className="mg-ticket mx-auto max-w-3xl p-8 text-center sm:p-12">
          <h2 className="text-3xl"><span className="mg-gold">{t('land.card_title')}</span></h2>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">{t('land.card')}</p>
          <button onClick={() => navigate('/signup')} className="mg-btn mt-8">{t('auth.create')}<ArrowRight className="h-4 w-4" /></button>
        </section>

        {/* Safety */}
        <section className="mg-card mx-auto max-w-4xl space-y-6 p-6 sm:p-10">
          <h2 className="text-2xl">{t('land.trust_title')}</h2>
          <ul className="grid gap-5 sm:grid-cols-2">
            {trust.map(([Icon, text], i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <span className="font-display text-sm mg-gold">Mucho Gusto Xo</span>
          <span>{t('land.foot')}</span>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
