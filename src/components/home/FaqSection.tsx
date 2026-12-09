"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "Do I need prior blockchain experience to participate?",
    answer:
      "No. Beginners receive Hardhat, Foundry, and Next.js starter kits plus pre-event intro workshops and 24-hour mentor support.",
  },
  {
    question: "What is the required team size, and what if I don't have a team?",
    answer:
      "Teams must have 2 to 4 members from any branch. Solo registrants can pair up with other builders during the Day 1 check-in mixer.",
  },
  {
    question: "Can we use pre-written code or AI coding tools?",
    answer:
      "You may use open-source libraries, starter templates, and AI coding assistants, provided your project logic and smart contracts are written during the 24 hours.",
  },
  {
    question: "How will projects be judged?",
    answer:
      "Judges evaluate working live demos against four published criteria: technical execution, on-chain utility, user experience, and stage pitch clarity.",
  },
  {
    question: "Is there any registration fee or hardware required?",
    answer:
      "Participation is free. Bring your laptop, charger, and student ID—Wi-Fi, power, and workspace are provided on campus.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section aria-labelledby="faq-heading" className="space-y-8">
      <h2
        id="faq-heading"
        className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
      >
        Common Questions
      </h2>

      <div className="divide-y divide-white/[0.08] overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 backdrop-blur-md">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-[48px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.02] sm:px-6 sm:py-4"
              >
                <span className="text-sm font-medium text-white sm:text-base">
                  {item.question}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#F7931A]" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 text-sm leading-relaxed text-zinc-400 sm:px-6 sm:pb-5">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
