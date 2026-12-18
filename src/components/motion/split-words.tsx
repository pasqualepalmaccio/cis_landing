"use client";

import { motion, useReducedMotion } from "motion/react";

type Props = {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  /* Su richiesta parte subito (titolo dell'apertura), altrimenti all'ingresso nella vista. */
  immediate?: boolean;
};

/* Ogni parola entra con un lieve scorrimento, una dopo l'altra. A riposo è
   già nella posizione finale e leggibile (anche senza JS): l'animazione è un
   abbellimento, non un cancello che nasconde il titolo. Il testo resta
   leggibile dagli screen reader come frase intera. */
export function SplitWords({ lines, className, lineClassName = "", delay = 0, immediate = false }: Props) {
  const reduce = useReducedMotion();
  let index = 0;
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } };
  return (
    <motion.span className={className} initial={reduce ? false : "hidden"} {...trigger}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, l) => (
        <span key={l} aria-hidden className={`block ${lineClassName}`}>
          {line.split(" ").map((word, w) => {
            const i = index++;
            return (
              <span key={w} className="inline-block pb-[0.12em] align-bottom">
                <motion.span
                  className="inline-block will-change-transform"
                  variants={{
                    hidden: { y: "16%" },
                    show: { y: "0%", transition: { duration: 0.7, delay: delay + i * 0.04, ease: [0.16, 1, 0.3, 1] } },
                  }}
                >
                  {word}
                </motion.span>
                {" "}
              </span>
            );
          })}
        </span>
      ))}
    </motion.span>
  );
}
