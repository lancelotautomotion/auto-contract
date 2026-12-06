'use client';

import { m, type Variants } from 'framer-motion';

export const EASE = [0.22, 1, 0.36, 1] as const;

const item: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

type Tag = 'div' | 'section' | 'li' | 'ul' | 'article' | 'figure' | 'header';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: Tag;
  id?: string;
}

export function Reveal({ children, className, delay = 0, as = 'div', id }: RevealProps) {
  const Comp = m[as];
  return (
    <Comp
      id={id}
      className={className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

export function Stagger({ children, className, as = 'div', gap = 0.07 }: { children: React.ReactNode; className?: string; as?: Tag; gap?: number }) {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 'some' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = 'div' }: { children: React.ReactNode; className?: string; as?: Tag }) {
  const Comp = m[as];
  return <Comp className={className} variants={item}>{children}</Comp>;
}
