import { useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/Contact";
import { Nav } from "./components/Nav";
import { PointerFX } from "./components/PointerFX";
import { ScrollTrigger, gsap, useGSAP } from "./lib/gsap";
import { TransitionProvider } from "./lib/transition";
import { CaseStudy } from "./pages/CaseStudy";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useGSAP(
    () => {
      gsap.fromTo(
        bar.current,
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } },
      );
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );
  return <div ref={bar} className="progress" aria-hidden="true" />;
}

export default function App() {
  const { pathname } = useLocation();

  // Text metrics change when the web fonts land; pins and splits must be re-measured.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <TransitionProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <ScrollProgress />
      <PointerFX />
      <main id="main" tabIndex={-1} key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </TransitionProvider>
  );
}
