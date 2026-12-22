import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { About } from "../components/About";
import { CapabilityMap } from "../components/CapabilityMap";
import { Contact } from "../components/Contact";
import { Experience } from "../components/Experience";
import { Hero } from "../components/Hero";
import { Manifesto } from "../components/Manifesto";
import { RequestFlow } from "../components/RequestFlow";
import { WorkGallery } from "../components/WorkGallery";
import { profile } from "../content/profile";
import { ScrollTrigger } from "../lib/gsap";
import { useReveals } from "../lib/reveals";

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();
  useReveals(root);

  useEffect(() => {
    document.title = `${profile.displayName} — ${profile.title}`;
  }, []);

  // Arriving with /#section (e.g. from a case study): measure pins first, then jump.
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }, 60);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <div ref={root}>
      <Hero />
      <Manifesto />
      <RequestFlow />
      <WorkGallery />
      <CapabilityMap />
      <About />
      <Experience />
      <Contact />
    </div>
  );
}
