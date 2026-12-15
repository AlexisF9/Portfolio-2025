"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import realisations from "@/public/realisations.json";
import { routes } from "@/src/i18n/config";
import { useI18n } from "@/src/i18n/i18n-provider";
import { Realisation } from "@/src/types";
import { RealisationCard } from "./realisation-card";
import { isHeroSequencePlaying, onHeroSequenceEnd } from "./hero-sequence";

gsap.registerPlugin(ScrollTrigger);

// Nombre de réalisations affichées
const count = 3;

// Les plus récentes ont l'id le plus élevé
const lastRealisations = [...(realisations as Realisation[])]
  .sort((a, b) => b.id - a.id)
  .slice(0, count);

export function LastRealisations() {
  const { lang, t } = useI18n();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardsRef = useRef<(HTMLLIElement | null)[]>([]);
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {});
    const title = titleRef.current;
    const button = buttonRef.current;
    const cards = cardsRef.current.filter(
      (el): el is HTMLLIElement => el !== null,
    );

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Desktop : tant que le hero s'anime, la section reste masquée
      if (isHeroSequencePlaying()) {
        ctx.add(() =>
          gsap.set(
            [...(title ? [title] : []), ...cards, ...(button ? [button] : [])],
            { opacity: 0 },
          ),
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

          // Les cartes, puis le bouton une fois les cartes apparues
          const tl = gsap.timeline({
            scrollTrigger: { trigger: cards[0], start: "top 85%" },
          });

          tl.fromTo(
            cards,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.15,
              duration: 0.8,
              ease: "power2.out",
            },
          );

          if (button) {
            tl.fromTo(
              button,
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
              "-=0.2",
            );
          }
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
    // Bandeau pleine largeur (sort du conteneur max-w-7xl de l'intro) :
    // fond noir en thème clair, blanc en thème sombre
    <section
      id="realisations"
      aria-labelledby="realisations-title"
      className="mx-[calc(50%-50vw)] mt-20 md:mt-24 bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
    >
      <div className="max-w-7xl mx-auto pr-4 pl-4 md:pr-9 md:pl-9 py-20 md:py-24">
        <h2
          ref={titleRef}
          id="realisations-title"
          className="font-gothic text-xl md:text-2xl mb-9"
        >
          {t.lastRealisations.title}
        </h2>

        {/* La carte force dark:text-white : on la repasse en sombre sur le fond blanc */}
        <ul className="grid grid-cols-1 lg:grid-cols-3 gap-9 dark:**:text-neutral-950!">
          {lastRealisations.map((card, index) => (
            <li
              key={card.id}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
            >
              <RealisationCard card={card} />
            </li>
          ))}
        </ul>

        {/* Bouton sous les cartes, centré */}
        <div ref={buttonRef} className="flex justify-center mt-9">
          <Link
            href={routes.projects[lang]}
            className="group flex items-center font-gothic w-full justify-center md:w-fit rounded-full py-3 px-4 bg-linear-to-r from-react to-vue text-neutral-950"
          >
            {t.lastRealisations.seeAll.replace(
              "{count}",
              String(realisations.length),
            )}
            {/* Même flèche au survol que le bouton « Parlons de votre projet » du hero */}
            <span
              aria-hidden="true"
              className="inline-flex overflow-hidden w-0 opacity-0 -translate-x-2 transition-all duration-300 ease-out group-hover:w-6 group-hover:ml-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:w-6 group-focus-visible:ml-2 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 motion-reduce:transition-none"
            >
              <ArrowRight className="shrink-0" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
