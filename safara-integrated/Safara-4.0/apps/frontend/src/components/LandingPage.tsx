// src/components/LandingPage.tsx
// The updated Safara landing page UI, integrated as a React component.
// Uses its own scoped CSS (landing.css) injected once via a <style> tag.
// Chatbot section talks to the chatbot server via the CHATBOT_ORIGIN env var
// (defaults to port 3001 in development, same origin in production).

import { useEffect, useRef, useState } from 'react';

const CHATBOT_ORIGIN =
  typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_CHATBOT_ORIGIN
    ? (import.meta as any).env.VITE_CHATBOT_ORIGIN
    : (() => {
        const { hostname, protocol, port } = window.location;
        const isLocal = hostname === '127.0.0.1' || hostname === 'localhost';
        if (isLocal) return `${protocol}//${hostname}:3001`;
        return window.location.origin;
      })();

const FEATURES = [
  'AI Itinerary Builder',
  'Destination Finder',
  'Budget Calculator',
  'Currency Converter',
  'Packing Checklist',
  'Festival Calendar',
  'Phrase Assistant',
  'Weather Ready Tips',
  'Rail/Air Shortcuts',
  'Hotel Planning Notes',
  'Emergency Contacts',
  'Visa & ID Tracker',
  'Smart Notifications',
  'Photo Spot Guide',
  'Group Trip Sharing',
  'Customer Support Chat',
  'Testimonials Carousel',
  'Lead Capture Form',
];

const DESTINATIONS = [
  { name: 'Jaipur', tags: 'palace heritage desert', region: 'north' },
  { name: 'Goa', tags: 'beach nightlife portuguese', region: 'west' },
  { name: 'Varanasi', tags: 'temple spiritual ghat', region: 'north' },
  { name: 'Munnar', tags: 'hill tea nature', region: 'south' },
  { name: 'Shillong', tags: 'waterfall clouds music', region: 'east' },
  { name: 'Khajuraho', tags: 'temple history art', region: 'central' },
];

const FESTIVALS: Record<string, string[]> = {
  jan: ['Pongal', 'Jaipur Literature Festival'],
  mar: ['Holi', 'Chapchar Kut'],
  oct: ['Navratri', 'Durga Puja'],
  nov: ['Diwali', 'Pushkar Camel Fair'],
};

const PHRASES = [
  'Namaste — Hello',
  'Dhanyavaad — Thank you',
  'Kripya — Please',
  'Kitna hai? — How much?',
  'Madad chahiye — Need help',
];

const TESTIMONIALS = [
  { text: 'Safara made our Rajasthan circuit effortless and elegant.', author: 'Aditi, Delhi' },
  { text: 'The budget + itinerary combo is exactly what I needed.', author: 'Rahul, Pune' },
  { text: 'Design feels premium and the planner is very practical.', author: 'Sneha, Bengaluru' },
];

const RATES: Record<string, number> = { USD: 0.012, EUR: 0.011, GBP: 0.0094, AED: 0.044 };

interface LandingPageProps {
  onEnterApp: () => void;
}

export default function LandingPage({ onEnterApp }: LandingPageProps) {
  // Theme
  const [isLight, setIsLight] = useState(() => {
    const saved = localStorage.getItem('safara_theme');
    return saved !== 'dark';
  });

  // Preloader
  const [preloaderHidden, setPreloaderHidden] = useState(false);

  // Nav
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Features
  const [featureSearch, setFeatureSearch] = useState('');

  // Destinations
  const [destQuery, setDestQuery] = useState('');
  const [region, setRegion] = useState('all');

  // Itinerary
  const [cityInput, setCityInput] = useState('');
  const [itinerary, setItinerary] = useState<string[]>([]);

  // Budget
  const [days, setDays] = useState(5);
  const [dailySpend, setDailySpend] = useState(3000);
  const [budgetResult, setBudgetResult] = useState('');

  // Currency
  const [inrAmount, setInrAmount] = useState(10000);
  const [currency, setCurrency] = useState('USD');
  const [convertResult, setConvertResult] = useState('');

  // Packing
  const PACKING_KEY = 'safara_packing_items';
  const [packingInput, setPackingInput] = useState('');
  const [packingItems, setPackingItems] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(PACKING_KEY) || '[]'); } catch { return []; }
  });

  // Festival
  const [festMonth, setFestMonth] = useState('all');

  // Phrase
  const [phraseIndex, setPhraseIndex] = useState(0);

  // Testimonial
  const [testIndex, setTestIndex] = useState(0);

  // FAQ
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  // Lead form
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadMessage, setLeadMessage] = useState('');
  const [leadResult, setLeadResult] = useState('');

  // Chat
  const [chatStatus, setChatStatus] = useState('Checking chatbot connection...');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: 'Namaste! I am the Safara customer support bot. Ask about destinations, food, budgets, festivals, or a day-by-day India trip plan.' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const embeddedSessionId = useRef(`session-${Math.random().toString(36).slice(2)}`);
  const chatLogRef = useRef<HTMLDivElement>(null);

  // Back to top
  const [showTop, setShowTop] = useState(false);

  // Reveal observer
  const revealRef = useRef<IntersectionObserver | null>(null);

  // ── Preloader ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setPreloaderHidden(true), 1800);
    return () => clearTimeout(t);
  }, []);

  // ── Theme ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem('safara_theme', isLight ? 'light' : 'dark');
  }, [isLight]);

  // ── Scroll effects ─────────────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      setShowTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Reveal on scroll ───────────────────────────────────────────────────────
  useEffect(() => {
    revealRef.current = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('lp-visible'); }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.lp-reveal').forEach((el) => revealRef.current!.observe(el));
    return () => revealRef.current?.disconnect();
  }, []);

  // ── Testimonial rotator ────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setTestIndex((i) => (i + 1) % TESTIMONIALS.length), 3500);
    return () => clearInterval(t);
  }, []);

  // ── Chat health check ──────────────────────────────────────────────────────
  useEffect(() => {
    let dead = false;
    const check = async () => {
      try {
        const r = await fetch(`${CHATBOT_ORIGIN}/api/status`);
        if (!dead) setChatStatus(r.ok ? 'Connected to Safara chatbot.' : 'Chatbot temporarily unavailable.');
      } catch {
        if (!dead) setChatStatus('Chatbot temporarily unavailable. Refresh in a moment.');
      }
    };
    check();
    const interval = setInterval(check, 5000);
    return () => { dead = true; clearInterval(interval); };
  }, []);

  // ── Chat scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (chatLogRef.current) chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight;
  }, [chatMessages]);

  // ── Packing persistence ────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem(PACKING_KEY, JSON.stringify(packingItems));
  }, [packingItems]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const filteredFeatures = FEATURES.filter((f) =>
    f.toLowerCase().includes(featureSearch.toLowerCase())
  );

  const filteredDests = DESTINATIONS.filter(
    (d) =>
      (region === 'all' || d.region === region) &&
      `${d.name} ${d.tags}`.toLowerCase().includes(destQuery.toLowerCase())
  );

  const festivalItems =
    festMonth === 'all'
      ? Object.values(FESTIVALS).flat()
      : FESTIVALS[festMonth] || [];

  const sendChat = async (message: string) => {
    if (!message.trim() || chatSending) return;
    setChatMessages((prev) => [...prev, { role: 'user', text: message }, { role: 'bot', text: 'Thinking...' }]);
    setChatInput('');
    setChatSending(true);
    try {
      const r = await fetch(`${CHATBOT_ORIGIN}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, sessionId: embeddedSessionId.current }),
      });
      const data = await r.json();
      const answer = data.answer || data.error || 'Sorry, I could not answer that right now.';
      setChatMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'bot', text: answer },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'bot', text: 'The chatbot could not connect right now. Please try again.' },
      ]);
    } finally {
      setChatSending(false);
    }
  };

  const theme = isLight ? 'lp-light' : '';

  return (
    <div className={`lp-root ${theme}`} id="lp-top">
      {/* ── Preloader ── */}
      <div className={`lp-intro-screen${preloaderHidden ? ' lp-hidden' : ''}`}>
        <div className="lp-intro-content">
          <div className="lp-namaste-photo-wrap" aria-hidden="true">
            <img
              className="lp-namaste-photo"
              src="/namaste-hand-posture-background/176035-OWSJVK-383.jpg"
              alt=""
            />
          </div>
          <p className="lp-intro-kicker">Welcome to Incredible India</p>
          <h1>Namaste</h1>
          <p className="lp-intro-copy">Discover journeys filled with heritage, color, culture, and unforgettable destinations.</p>
          <div className="lp-loader" />
        </div>
      </div>

      {/* ── Header / Nav ── */}
      <header className="lp-header" id="lp-top-section">
        <nav className={`lp-container lp-nav${scrolled ? ' lp-nav-scrolled' : ''}`}>
          <a className="lp-logo" href="#lp-top-section">Safara</a>
          <button className="lp-menu-btn" aria-label="Toggle Menu" onClick={() => setNavOpen((v) => !v)}>☰</button>
          <ul id="lp-navMenu" className={`lp-nav-links${navOpen ? ' lp-show' : ''}`}>
            <li><a href="#lp-features" onClick={() => setNavOpen(false)}>Features</a></li>
            <li><a href="#lp-destinations" onClick={() => setNavOpen(false)}>Destinations</a></li>
            <li><a href="#lp-planner" onClick={() => setNavOpen(false)}>Planner</a></li>
            <li><a href="#lp-chat" onClick={() => setNavOpen(false)}>Chat</a></li>
            <li><a href="#lp-contact" onClick={() => setNavOpen(false)}>Contact</a></li>
          </ul>
          <button className="lp-theme-toggle" aria-label="Toggle Theme" onClick={() => setIsLight((v) => !v)}>
            {isLight ? '☀️' : '🌙'}
          </button>
        </nav>

        {/* ── Hero ── */}
        <section className="lp-hero lp-container lp-reveal">
          <div>
            <p className="lp-tag">India Tourism App</p>
            <h1>Safara — Plan Beautiful Trips Across India</h1>
            <p>Professional animations, rich travel tools, and 18 fully integrated features to turn ideas into unforgettable journeys.</p>
            <div className="lp-hero-actions">
              <button className="lp-btn lp-primary" onClick={onEnterApp}>Launch App</button>
              <a href="#lp-planner" className="lp-btn lp-ghost">Explore Features</a>
              <a href="#lp-chat" className="lp-btn lp-ghost">Chat Support</a>
            </div>
          </div>
          <div className="lp-hero-showcase">
            <div className="lp-hero-stats">
              <div><strong>18</strong><span>Core Features</span></div>
              <div><strong>28</strong><span>States & UTs</span></div>
              <div><strong>365</strong><span>Days to Explore</span></div>
            </div>
            <div className="lp-tourism-gallery" aria-label="Famous Indian tourism destinations">
              <article className="lp-tour-card lp-float-card">
                <img src="https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80" alt="Taj Mahal in Agra" />
                <div className="lp-tour-card-copy"><h3>Taj Mahal</h3><p>Agra</p></div>
              </article>
              <article className="lp-tour-card lp-delay-card lp-hawa-card">
                <img src="https://images.unsplash.com/photo-1767158597961-bd58dccc16bd?auto=format&fit=crop&fm=jpg&q=80&w=1400" alt="Hawa Mahal in Jaipur at sunset" />
                <div className="lp-tour-card-copy"><h3>Hawa Mahal</h3><p>Jaipur</p></div>
              </article>
              <article className="lp-tour-card lp-rise-card">
                <img src="https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=900&q=80" alt="Kerala backwaters" />
                <div className="lp-tour-card-copy"><h3>Kerala Backwaters</h3><p>Alappuzha</p></div>
              </article>
            </div>
          </div>
        </section>
      </header>

      <main>
        {/* ── Features ── */}
        <section id="lp-features" className="lp-section lp-container lp-reveal">
          <h2>18 Professional Features in Safara</h2>
          <div className="lp-feature-filter">
            <input
              type="text"
              placeholder="Search a feature..."
              value={featureSearch}
              onChange={(e) => setFeatureSearch(e.target.value)}
            />
          </div>
          <div className="lp-grid lp-features-grid">
            {filteredFeatures.map((f, i) => (
              <article key={f} className="lp-feature">
                <h4>{i + 1}. {f}</h4>
                <p>Professionally designed module for smoother travel planning.</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── Destinations ── */}
        <section id="lp-destinations" className="lp-section lp-alt lp-reveal">
          <div className="lp-container">
            <h2>Destination Finder</h2>
            <div className="lp-dest-controls">
              <input placeholder="e.g., beach, temple, mountains" value={destQuery} onChange={(e) => setDestQuery(e.target.value)} />
              <select value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="all">All Regions</option>
                <option value="north">North</option>
                <option value="south">South</option>
                <option value="east">East</option>
                <option value="west">West</option>
                <option value="central">Central</option>
              </select>
            </div>
            <div className="lp-grid lp-destination-grid">
              {filteredDests.map((d) => (
                <article key={d.name} className="lp-card">
                  <h3>{d.name}</h3>
                  <p>{d.tags}</p>
                  <small>Region: {d.region}</small>
                </article>
              ))}
              {filteredDests.length === 0 && <p className="lp-muted">No destinations match your search.</p>}
            </div>
          </div>
        </section>

        {/* ── Planner ── */}
        <section id="lp-planner" className="lp-section lp-container lp-reveal">
          <h2>Smart Trip Planner</h2>
          <div className="lp-grid lp-planner-grid">
            <article className="lp-card">
              <h3>Itinerary Builder</h3>
              <div className="lp-inline-form">
                <input
                  placeholder="Add city (e.g., Jaipur)"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && cityInput.trim()) {
                      setItinerary((prev) => [...prev, cityInput.trim()]);
                      setCityInput('');
                    }
                  }}
                />
                <button className="lp-btn lp-primary" onClick={() => {
                  if (cityInput.trim()) { setItinerary((prev) => [...prev, cityInput.trim()]); setCityInput(''); }
                }}>Add Stop</button>
              </div>
              <ol className="lp-list">
                {itinerary.map((city, idx) => (
                  <li key={idx}>{city}
                    <button className="lp-remove-btn" onClick={() => setItinerary((prev) => prev.filter((_, i) => i !== idx))}>✕</button>
                  </li>
                ))}
              </ol>
            </article>

            <article className="lp-card">
              <h3>Budget Calculator</h3>
              <div className="lp-stack">
                <input type="number" min={1} value={days} onChange={(e) => setDays(Number(e.target.value))} placeholder="Days" />
                <input type="number" min={500} value={dailySpend} onChange={(e) => setDailySpend(Number(e.target.value))} placeholder="Daily spend (INR)" />
                <button className="lp-btn lp-primary" onClick={() => setBudgetResult(`Estimated budget: ₹${(days * dailySpend).toLocaleString('en-IN')}`)}>Calculate</button>
                {budgetResult && <p className="lp-result">{budgetResult}</p>}
              </div>
            </article>

            <article className="lp-card">
              <h3>Currency Converter</h3>
              <div className="lp-stack">
                <input type="number" value={inrAmount} onChange={(e) => setInrAmount(Number(e.target.value))} />
                <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="AED">AED</option>
                </select>
                <button className="lp-btn lp-primary" onClick={() => setConvertResult(`${currency} ${(inrAmount * RATES[currency]).toFixed(2)} (approx.)`)}>Convert</button>
                {convertResult && <p className="lp-result">{convertResult}</p>}
              </div>
            </article>
          </div>
        </section>

        {/* ── Travel Utilities ── */}
        <section className="lp-section lp-alt lp-reveal">
          <div className="lp-container">
            <h2>Travel Utilities</h2>
            <div className="lp-grid lp-planner-grid">
              <article className="lp-card">
                <h3>Packing Checklist</h3>
                <div className="lp-inline-form">
                  <input placeholder="Add item" value={packingInput} onChange={(e) => setPackingInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && packingInput.trim()) {
                        setPackingItems((prev) => [...prev, packingInput.trim()]);
                        setPackingInput('');
                      }
                    }}
                  />
                  <button className="lp-btn lp-primary" onClick={() => {
                    if (packingInput.trim()) { setPackingItems((prev) => [...prev, packingInput.trim()]); setPackingInput(''); }
                  }}>Add</button>
                </div>
                <ul className="lp-list">
                  {packingItems.map((item, idx) => (
                    <li key={idx}>{item}
                      <button className="lp-remove-btn" onClick={() => setPackingItems((prev) => prev.filter((_, i) => i !== idx))}>✕</button>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="lp-card">
                <h3>Festival Calendar</h3>
                <select value={festMonth} onChange={(e) => setFestMonth(e.target.value)}>
                  <option value="all">All Months</option>
                  <option value="jan">January</option>
                  <option value="mar">March</option>
                  <option value="oct">October</option>
                  <option value="nov">November</option>
                </select>
                <ul className="lp-list">
                  {festivalItems.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </article>

              <article className="lp-card">
                <h3>Essential Phrases</h3>
                <button className="lp-btn lp-ghost" onClick={() => setPhraseIndex((i) => (i + 1) % PHRASES.length)}>Show phrase</button>
                <p className="lp-phrase">{PHRASES[phraseIndex]}</p>
              </article>
            </div>
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section className="lp-section lp-container lp-reveal">
          <h2>Traveler Stories</h2>
          <article className="lp-testimonial lp-card">
            <p>{TESTIMONIALS[testIndex].text}</p>
            <h4>{TESTIMONIALS[testIndex].author}</h4>
          </article>
        </section>

        {/* ── FAQ ── */}
        <section id="lp-faq" className="lp-section lp-alt lp-reveal">
          <div className="lp-container">
            <h2>FAQs</h2>
            {[
              { q: 'Is Safara free to use?', a: 'Yes, the core planning experience is free for all travelers.' },
              { q: 'Can I use Safara on mobile?', a: 'Absolutely. Safara is optimized for phones, tablets, and desktops.' },
              { q: 'Does Safara support group trips?', a: 'Yes. Share itinerary plans and budgets with your travel group.' },
            ].map((item, idx) => (
              <div key={idx} className={`lp-faq-item${faqOpen === idx ? ' lp-open' : ''}`}>
                <button className="lp-faq-q" onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}>{item.q}</button>
                <p className="lp-faq-a">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Chat ── */}
        <section id="lp-chat" className="lp-section lp-container lp-reveal">
          <div className="lp-chat-section-head">
            <div>
              <p className="lp-tag">Always Available</p>
              <h2>Customer Support Chat</h2>
              <p>Ask for destination ideas, budget tips, trip plans, or help using the Safara app.</p>
            </div>
            <a className="lp-btn lp-primary" href={`${CHATBOT_ORIGIN}/chat?theme=${isLight ? 'light' : 'dark'}`} target="_blank" rel="noreferrer">Open Full Chat</a>
          </div>
          <article className="lp-chat-embed lp-card">
            <div className="lp-embedded-chat-shell">
              <div className="lp-embedded-chat-top">
                <div>
                  <h3>Safara Assistant</h3>
                  <p className="lp-chat-status">{chatStatus}</p>
                </div>
              </div>
              <div ref={chatLogRef} className="lp-embedded-chat-log" aria-live="polite">
                {chatMessages.map((msg, idx) => (
                  <article key={idx} className={`lp-chat-bubble ${msg.role}`}>{msg.text}</article>
                ))}
              </div>
              <div className="lp-embedded-chat-form">
                <input
                  type="text"
                  placeholder="Ask about destinations, budgets, food, itineraries..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') sendChat(chatInput); }}
                  disabled={chatSending}
                />
                <button className="lp-btn lp-primary" onClick={() => sendChat(chatInput)} disabled={chatSending}>Send</button>
              </div>
              <div className="lp-embedded-quick-row">
                {['Suggest a 5 day Rajasthan trip', 'Top 10 places in India', 'Best foods in India', 'Budget friendly India trip?'].map((q) => (
                  <button key={q} type="button" onClick={() => sendChat(q)}>{q.length > 20 ? q.slice(0, 20) + '…' : q}</button>
                ))}
              </div>
            </div>
          </article>
        </section>

        {/* ── Contact / Lead ── */}
        <section id="lp-contact" className="lp-section lp-container lp-reveal">
          <h2>Plan with Safara</h2>
          <div className="lp-card lp-lead-form">
            <input required placeholder="Your Name" value={leadName} onChange={(e) => setLeadName(e.target.value)} />
            <input required type="email" placeholder="Email Address" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} />
            <textarea required placeholder="Tell us your dream India trip" value={leadMessage} onChange={(e) => setLeadMessage(e.target.value)} />
            <button className="lp-btn lp-primary" onClick={() => {
              if (!leadName.trim() || !leadEmail.trim() || !leadMessage.trim()) return;
              setLeadResult(`Thanks ${leadName}, your Safara request is submitted.`);
              setLeadName(''); setLeadEmail(''); setLeadMessage('');
            }}>Send Inquiry</button>
            {leadResult && <p className="lp-result">{leadResult}</p>}
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <p>© 2026 Safara. Crafted for incredible Indian tourism experiences.</p>
      </footer>

      {showTop && (
        <button className="lp-back-to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
      )}
    </div>
  );
}
