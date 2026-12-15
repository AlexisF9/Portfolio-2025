"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { CodeXml, Layers, Monitor, PersonStanding } from "lucide-react";
import { useI18n } from "@/src/i18n/i18n-provider";
import { isHeroSequencePlaying, onHeroSequenceEnd } from "./hero-sequence";

gsap.registerPlugin(ScrollTrigger);

// Icône de chaque offre (clé "name" du dictionnaire)
const icons = {
  showcase: Monitor,
  webapp: CodeXml,
  designSystem: Layers,
  accessibility: PersonStanding,
};

// Offre mise en avant (carte sombre)
const highlighted = "accessibility";

export function Propositions() {
  const { t } = useI18n();
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {});
    const title = titleRef.current;
    const cards = cardsRef.current.filter(
      (el): el is HTMLElement => el !== null,
    );

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Desktop : tant que le hero s'anime, la section reste masquée
      if (isHeroSequencePlaying()) {
        ctx.add(() =>
          gsap.set([...(title ? [title] : []), ...cards], { opacity: 0 }),
        );
      }

      // Les animations ne sont créées qu'à la fin de celles du hero
      const unsubscribe = onHeroSequenceEnd(() =>
        ctx.add(() => {
          if (title) {
            gsap.fromTo(
              title,
              { opacity: 0, x: 40 },
              {
                opacity: 1,
                x: 0,
                duration: 1.5,
                ease: "power3.out",
                scrollTrigger: { trigger: title, start: "top 90%" },
              },
            );
          }

          gsap.fromTo(
            cards,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.15,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: { trigger: cards[0], start: "top 85%" },
            },
          );
        }),
      );

      return () => unsubscribe();
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="max-w-7xl mx-auto pr-4 pl-4 md:pr-9 md:pl-9 mt-20 md:mt-24"
    >
      <div
        ref={titleRef}
        className="flex flex-wrap justify-between items-end gap-4 mb-9 dark:text-white"
      >
        <h2 id="services-title" className="font-gothic text-xl md:text-2xl">
          {t.propositions.title}
        </h2>
        <p className="max-w-[420px] text-neutral-600 dark:text-neutral-400">
          {t.propositions.subtitle}
        </p>
      </div>

      <ul className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {t.propositions.items.map((item, index) => {
          const Icon = icons[item.name as keyof typeof icons];
          const isHighlighted = item.name === highlighted;

          return (
            <li
              key={item.name}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              className={`flex flex-col gap-3.5 p-7 border rounded-[28px] ${
                isHighlighted
                  ? "bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white"
                  : "border-neutral-950 dark:border-white dark:text-white"
              }`}
            >
              {Icon && (
                <Icon
                  aria-hidden="true"
                  className="w-7 h-7 shrink-0"
                  strokeWidth={1.6}
                />
              )}
              <h3 className="font-gothic text-lg">{item.title}</h3>
              <p
                className={
                  isHighlighted
                    ? "text-neutral-200 dark:text-neutral-700"
                    : "text-neutral-700 dark:text-neutral-300"
                }
              >
                {item.text}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
