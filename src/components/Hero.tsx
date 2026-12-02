"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Download, Mail, MapPin } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import Typewriter from "./Typewriter";
import { GithubIcon, LinkedinIcon } from "./icons";
import { profile } from "@/data/content";

// Entrance runs in CSS (see .hero-rise in globals.css) so the hero shows on
// first paint instead of waiting for JavaScript. --i sets each item's place in
// the sequence.
const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const [first, ...rest] = profile.name.split(" ");

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate flex min-h-svh items-center overflow-hidden pt-24 pb-16"
    >
      <div
        aria-hidden="true"
        className="absolute -left-40 top-1/3 -z-10 size-[34rem] rounded-full bg-signal/15 blur-[120px]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div style={{ y: textY }}>
          <div style={step(0)} className="hero-rise flex flex-wrap gap-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/70 px-4 py-1.5 text-sm text-haze backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-glow opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-glow" />
              </span>
              Currently at {profile.company}
            </p>
            {profile.availability.open && (
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-4 py-1.5 text-sm text-moon backdrop-blur transition-colors hover:border-ember/70"
              >
                <span className="size-2 rounded-full bg-ember shadow-[0_0_10px_var(--color-ember)]" />
                {profile.availability.label}
              </a>
            )}
          </div>

          <h1 className="mt-6 font-semibold text-[clamp(3rem,10.5vw,6.75rem)] leading-[0.95]">
            <span style={step(1)} className="hero-rise block glow-text">
              {first}
            </span>
            <span
              style={step(2)}
              className="hero-rise block bg-gradient-to-r from-moon via-glow to-signal bg-clip-text text-transparent"
            >
              {rest.join(" ")}
            </span>
          </h1>

          <p
            style={step(2.6)}
            className="hero-rise mt-5 min-h-[1.6em] font-display text-2xl font-medium text-glow sm:text-3xl"
          >
            <Typewriter phrases={profile.roles} />
          </p>

          <p
            style={step(3)}
            className="hero-rise mt-4 max-w-xl text-lg text-haze sm:text-xl"
          >
            {profile.tagline}
          </p>

          <p
            style={step(4)}
            className="hero-rise mt-4 flex items-center gap-2 text-sm text-haze"
          >
            <MapPin size={16} className="text-ember" />
            {profile.location}
          </p>

          <div
            style={step(5)}
            className="hero-rise mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="#projects"
              className="rounded-full bg-moon px-6 py-3 font-medium text-night shadow-glow transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              See my work
            </a>
            <a
              href={profile.resume}
              download
              className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/60 px-6 py-3 font-medium text-moon backdrop-blur transition-colors hover:border-glow/60"
            >
              <Download size={18} />
              Download resume
            </a>
            <div className="flex items-center gap-1 sm:ml-2">
              {[
                { href: profile.github, label: "GitHub", icon: <GithubIcon /> },
                {
                  href: profile.linkedin,
                  label: "LinkedIn",
                  icon: <LinkedinIcon />,
                },
                {
                  href: `mailto:${profile.email}`,
                  label: "Email",
                  icon: <Mail size={20} />,
                },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="grid size-11 place-items-center rounded-full text-haze transition-colors hover:bg-panel hover:text-glow"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Dark theme: the night photo, its black sky blended away so the portrait and moon sit among the stars.
            Light theme: the daytime portrait in a soft frame. */}
        <motion.div
          style={{ y: photoY }}
          initial={{ scale: 0.96 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-sm lg:max-w-none"
        >
          <div className="light:hidden">
            <div
              aria-hidden="true"
              className="absolute left-[38%] top-[12%] size-40 rounded-full bg-glow/30 blur-3xl animate-pulse-glow"
            />
            <Image
              src="/images/hashir-night.webp"
              alt={`${profile.name} standing under a full moon at night`}
              width={1100}
              height={1466}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 40vw, 80vw"
              className="relative h-auto w-full mix-blend-screen [mask-composite:intersect] [mask-image:radial-gradient(ellipse_56%_60%_at_52%_50%,black_50%,transparent_100%),linear-gradient(to_top,transparent,black_28%),linear-gradient(to_right,transparent,black_32%)]"
            />
          </div>

          <div className="relative hidden light:block lg:pl-6">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-signal/35 via-transparent to-ember/25 blur-2xl"
            />
            <Image
              src="/images/hashir-about.webp"
              alt={`Portrait of ${profile.name}, smiling`}
              width={900}
              height={1200}
              sizes="(min-width: 1024px) 40vw, 80vw"
              className="relative h-auto w-full rounded-[2rem] border border-line shadow-glow-soft"
            />
          </div>
        </motion.div>
      </div>

      <motion.a
        href="#about"
        aria-label="Scroll to about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-haze hover:text-glow sm:block"
      >
        <ArrowDown className="animate-bounce" size={22} />
      </motion.a>
    </section>
  );
}
