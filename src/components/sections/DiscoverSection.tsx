import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsapSetup";
import "./DiscoverSection.css";

const CARDS = [
  {
    title: "Cyber + Hannya",
    body: "A traditional Hannya silhouette rebuilt in circuitry and chrome — rage rendered as machinery.",
  },
  {
    title: "Simple Mask",
    body: "Stripped back to bare form: a quiet, unpainted face that lets the sculpt do the talking.",
  },
];

export function DiscoverSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".discover__heading", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".discover__heading",
          start: "top 85%",
        },
      });

      gsap.utils.toArray<HTMLElement>(".discover__card").forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 56,
          duration: 0.8,
          delay: i * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="discover" ref={sectionRef}>
      <h2 className="discover__heading">Two Masks, One Origin</h2>
      <div className="discover__grid">
        {CARDS.map((card) => (
          <article className="discover__card" key={card.title}>
            <h3>{card.title}</h3>
            <p>{card.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
