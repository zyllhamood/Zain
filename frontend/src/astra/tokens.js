import { chakra, shouldForwardProp } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { isValidMotionProp, motion } from 'framer-motion';

/* Darkroom identity: near-black "night", warm paper for light sections, one
   safelight-red accent (also the REC dot). Motion language = "focus pull":
   things arrive blurred and settle sharp; images open like a shutter. */
export const C = {
  night: '#0D0C0C',
  coal: '#171515',
  brand: '#322F31',
  bone: '#EEEAE3',
  paper: '#F4F1EB',
  ink: '#151314',
  smoke: '#9B9491',
  ash: '#6B6462',
  safe: '#E5452F',
  lineD: 'rgba(238,234,227,0.13)',
  lineL: 'rgba(21,19,20,0.13)',
};

export const F = {
  display: '"Thmanyah Serif Display", "Thmanyah Sans", system-ui, serif',
  body: '"Thmanyah Sans", system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, monospace',
};

export const EASE = [0.22, 1, 0.36, 1];
export const shell = { maxW: '1440px', px: { base: 5, md: 10, lg: 14 } };
export const WHATSAPP = 'https://wa.me/966554043696';
/* the route this design lives on; header links from other pages come back here */
export const HOME = '/opus';

export const pad = n => String(n).padStart(2, '0');
export const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min; };
export const clock = s => `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`;
export const waLink = text => `${WHATSAPP}?text=${encodeURIComponent(text)}`;

const forward = { shouldForwardProp: p => isValidMotionProp(p) || shouldForwardProp(p) };
export const MBox = chakra(motion.div, forward);
export const MImg = chakra(motion.img, forward);
export const MHeader = chakra(motion.header, forward);
export const MLi = chakra(motion.li, forward);

export const blink = keyframes`0%,49%{opacity:1}50%,100%{opacity:.2}`;
export const pulse = keyframes`0%{box-shadow:0 0 0 0 rgba(229,69,47,.5)}70%{box-shadow:0 0 0 26px rgba(229,69,47,0)}100%{box-shadow:0 0 0 0 rgba(229,69,47,0)}`;
export const drip = keyframes`0%{transform:translateY(-100%)}100%{transform:translateY(220%)}`;
export const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } };

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
export const grain = { '&::after': { content: '""', position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: GRAIN, opacity: 0.06, zIndex: 3 } };
