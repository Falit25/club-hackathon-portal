"use client";

import React from "react";
import { motion } from "framer-motion";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-4 py-12 sm:py-16"
    >
      {children}
    </motion.div>
  );
}
