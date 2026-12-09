import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import {
  Box, Button, Container, Flex, Heading, Icon, IconButton, Image, Link, Modal, ModalContent, ModalOverlay, Text, useMediaQuery,
} from '@chakra-ui/react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AnimatePresence, MotionConfig, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from 'framer-motion';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import useEmblaCarousel from 'embla-carousel-react';
import '@fontsource-variable/jetbrains-mono';
import './fonts.css';
import { C, EASE, F, HOME, MBox, MHeader, WHATSAPP, blink, calm, clock, grain, pad, shell, waLink } from './tokens';
import { LensMark, WORD_AR, WORD_EN, Wordmark } from './LensMark';
import { FORMAT_LABEL } from './works';

/* ───────────── small pieces ───────────── */
const GLYPHS = {
  arrow: <path d="M19 12H5m6-6-6 6 6 6" />,
  arrowOut: <path d="M17 7 7 17m0-9v9h9" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
  bank: <path d="m2.5 9 9.5-6 9.5 6H2.5Zm2 11h15M7 12v5m5-5v5m5-5v5" />,
  chat: <path d="M20.5 11.6a8.5 8.5 0 0 1-12.1 7.8L3 21l1.5-5.2a8.5 8.5 0 1 1 16-4.2Z" />,
  phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></>,
};
export function Glyph({ name, ...props }) {
  return (
    <Icon viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      {GLYPHS[name]}
    </Icon>
  );
}

export function RecDot({ size = '7px' }) {
  return <Box as="span" display="inline-block" flex="none" boxSize={size} rounded="full" bg={C.safe} animation={`${blink} 1.3s steps(1) infinite`} sx={calm} />;
}

export function Corners({ size = '18px', color = 'rgba(238,234,227,.7)', weight = '1.5px', ...rest }) {
  return (
    <Box position="absolute" pointerEvents="none" aria-hidden zIndex={2} {...rest}>
      {[['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].map(([v, h]) => (
        <Box key={v + h} position="absolute" {...{ [v]: 0, [h]: 0 }} w={size} h={size} borderStyle="solid" borderColor={color} borderWidth={0}
          {...{ [v === 'top' ? 'borderTopWidth' : 'borderBottomWidth']: weight, [h === 'left' ? 'borderLeftWidth' : 'borderRightWidth']: weight }} />
      ))}
    </Box>
  );
}

export function Eyebrow({ index, children, light }) {
  return (
    <Flex align="center" gap={3} color={light ? C.ash : C.smoke} mb={{ base: 4, md: 5 }}>
      <Text as="span" fontFamily={F.mono} fontSize="0.72rem" letterSpacing="0.14em" color={C.safe} dir="ltr">{index}</Text>
      <Box as="span" w="28px" h="1px" bg="currentColor" opacity={0.5} />
      <Text as="span" fontSize="sm" fontWeight={500}>{children}</Text>
    </Flex>
  );
}

/* Headline that "focus pulls" word by word (whole words only, so Arabic letters stay joined). */
export function FocusText({ children, as = 'h2', delay = 0, ...props }) {
  const words = String(children).split(' ');
  return (
    <Heading as={as} fontFamily={F.display} fontWeight={700} lineHeight={1.15} {...props}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <motion.span style={{ display: 'inline-block' }}
            initial={{ opacity: 0, y: '0.35em', filter: 'blur(12px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: delay + i * 0.07, duration: 1, ease: EASE } }}
            viewport={{ once: true, amount: 0.8 }}>
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Heading>
  );
}

/* ───────────── navigation ───────────── */
const homePath = () => {
  try { return sessionStorage.getItem('astra-home') || HOME; } catch { return HOME; }
};

/* Scroll to a section on this page, or open the home page at that section. */
export function useGo() {
  const lenis = useLenis();
  const navigate = useNavigate();
  return useCallback((event, id) => {
    event?.preventDefault?.();
    const el = document.getElementById(id);
    if (!el) {
      navigate(id === 'home' ? homePath() : `${homePath()}#${id}`);
      return;
    }
    const target = id === 'home' ? 0 : el;
    if (lenis) lenis.scrollTo(target, { duration: 1.6, force: true });
    else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  }, [lenis, navigate]);
}

export function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(',');
  useEffect(() => {
    const els = key.split(',').map(id => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

const NAV = [
  { id: 'works', label: 'الأعمال', to: '/works' },
  { id: 'services', label: 'الخدمات' },
  { id: 'about', label: 'عن زين' },
  { id: 'contact', label: 'تواصل' },
];

function Burger({ open }) {
  return (
    <Box position="relative" w="20px" h="12px">
      <MBox position="absolute" left={0} right={0} top={0} h="1.5px" bg="currentColor" animate={{ y: open ? 5.25 : 0, rotate: open ? 45 : 0 }} />
      <MBox position="absolute" left={0} right={0} bottom={0} h="1.5px" bg="currentColor" animate={{ y: open ? -5.25 : 0, rotate: open ? -45 : 0 }} />
    </Box>
  );
}

function MobileMenu({ origin, onClose, go, active }) {
  const r = Math.hypot(window.innerWidth, window.innerHeight);
  const at = `at ${origin.x}px ${origin.y}px`;
  const items = [{ id: 'home', label: 'الرئيسية' }, ...NAV];
  return (
    <MBox position="fixed" inset={0} zIndex={40} bg={C.night} color={C.bone} display="flex" flexDirection="column" justifyContent="space-between"
      pt="104px" pb={8} px={6} sx={grain} data-lenis-prevent=""
      initial={{ clipPath: `circle(0px ${at})` }}
      animate={{ clipPath: `circle(${r}px ${at})`, transition: { duration: 0.8, ease: EASE } }}
      exit={{ clipPath: `circle(0px ${at})`, transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] } }}>
      <Box as="nav" aria-label="قائمة الجوال">
        <Box as="ol" listStyleType="none" m={0}>
          {items.map((item, i) => (
            <motion.li key={item.id}
              initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: 0.22 + i * 0.07, duration: 0.8, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              <Link {...(item.to ? { as: RouterLink, to: item.to, onClick: onClose } : {
                href: '#' + item.id,
                onClick: e => { e.preventDefault(); onClose(); setTimeout(() => go(null, item.id), 60); },
              })} display="flex" alignItems="baseline" gap={4} py={3} borderBottom="1px solid" borderColor={C.lineD}
                _hover={{ textDecoration: 'none', color: C.safe }}>
                <Text as="span" fontFamily={F.mono} fontSize="xs" color={C.safe} dir="ltr">{pad(i)}</Text>
                <Text as="span" fontFamily={F.display} fontWeight={700} fontSize="2.4rem" lineHeight={1.2} color={active === item.id ? C.safe : undefined}>{item.label}</Text>
              </Link>
            </motion.li>
          ))}
        </Box>
      </Box>
      <Flex direction="column" gap={2}>
        <Text fontSize="sm" color={C.smoke}>للحجز والاستفسار</Text>
        <Link href={WHATSAPP} isExternal fontSize="xl" fontWeight={500} dir="ltr" textAlign="right">+966 55 404 3696</Link>
      </Flex>
    </MBox>
  );
}

export function Header({ page = 'home' }) {
  const go = useGo();
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const section = useActiveSection(['home', 'work', 'clients', 'services', 'about', 'contact']);
  const active = page === 'works' || section === 'work' || section === 'clients' ? 'works' : section;
  const spin = useSpring(useTransform(scrollY, v => v * 0.09), { stiffness: 110, damping: 20 });

  useMotionValueEvent(scrollY, 'change', v => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(v > prev && v > 320);
    setSolid(v > 24);
  });
  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop(); else lenis.start();
  }, [open, lenis]);
  useEffect(() => {
    if (!open) return undefined;
    const esc = e => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const book = page === 'home'
    ? { as: 'a', href: '#contact', onClick: e => go(e, 'contact') }
    : { as: 'a', href: WHATSAPP, target: '_blank', rel: 'noopener noreferrer' };
  return (
    <>
      <MHeader position="fixed" top={{ base: 2.5, md: 4 }} insetX={{ base: 2.5, md: 5 }} zIndex={50}
        initial={false} animate={{ y: hidden && !open ? '-140%' : '0%', transition: { duration: 0.5, ease: EASE } }}>
        <Flex maxW="1400px" mx="auto" h={{ base: '58px', md: '64px' }} align="center" justify="space-between" pr={{ base: 3, md: 4 }} pl={{ base: 1.5, md: 2 }}
          rounded="full" color={C.bone} border="1px solid"
          bg={solid || open || page !== 'home' ? 'rgba(13,12,12,.62)' : 'transparent'} borderColor={solid || page !== 'home' ? C.lineD : 'transparent'}
          backdropFilter={solid || page !== 'home' ? 'blur(14px) saturate(140%)' : 'none'}
          transition="background .4s, border-color .4s">
          <Link href="#home" onClick={e => { setOpen(false); go(e, 'home'); }} display="flex" alignItems="center" gap={2.5}
            aria-label="زين العابدين، الرئيسية" _hover={{ textDecoration: 'none' }}>
            <Box boxSize={{ base: '32px', md: '36px' }} flex="none"><LensMark color={C.bone} stroke={C.safe} spin={spin} delay={0.15} /></Box>
            <Box lineHeight={1.15}>
              <Text fontFamily={F.display} fontWeight={700} fontSize={{ base: 'md', md: 'lg' }}>زين العابدين</Text>
              <Text fontFamily={F.mono} fontSize="0.58rem" letterSpacing="0.22em" color={C.smoke} dir="ltr" textAlign="right">PHOTO · FILM</Text>
            </Box>
          </Link>
          <Flex as="nav" aria-label="التنقل الرئيسي" display={{ base: 'none', md: 'flex' }} gap={1}>
            {NAV.map(item => {
              const on = active === item.id;
              return (
                <Link key={item.id} {...(item.to ? { as: RouterLink, to: item.to } : { href: '#' + item.id, onClick: e => go(e, item.id) })}
                  position="relative" px={4} py={2} rounded="full" fontSize="sm" fontWeight={500} color={on ? C.night : C.bone} transition="color .3s"
                  aria-current={on ? (item.to ? 'page' : 'location') : undefined} _hover={{ textDecoration: 'none', color: on ? C.night : '#fff' }}>
                  {on && <motion.span layoutId="nav-pill" style={{ position: 'absolute', inset: 0, borderRadius: 999, background: C.bone }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <Box as="span" position="relative">{item.label}</Box>
                </Link>
              );
            })}
          </Flex>
          <Flex align="center" gap={1}>
            <Button {...book} display={{ base: 'none', sm: 'inline-flex' }} h="46px" px={5} gap={2.5}
              rounded="full" bg={C.bone} color={C.night} fontWeight={600} fontSize="sm" _hover={{ bg: '#fff' }} _active={{ bg: C.bone }}>
              <RecDot /> احجز جلسة
            </Button>
            <IconButton display={{ md: 'none' }} aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={open}
              variant="ghost" rounded="full" boxSize="46px" color={C.bone} _hover={{ bg: 'whiteAlpha.100' }} _active={{ bg: 'whiteAlpha.200' }}
              icon={<Burger open={open} />}
              onClick={e => {
                const r = e.currentTarget.getBoundingClientRect();
                setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
                setOpen(o => !o);
              }} />
          </Flex>
        </Flex>
      </MHeader>
      <AnimatePresence>{open && <MobileMenu origin={origin} onClose={() => setOpen(false)} go={go} active={active} />}</AnimatePresence>
    </>
  );
}

/* ───────────── footer ───────────── */
export function Footer() {
  const go = useGo();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <Box as="footer" bg={C.night} color={C.bone} borderTop="1px solid" borderColor={C.lineD} pt={{ base: 14, md: 20 }} pb={6}>
      <Container {...shell}>
        <Flex ref={ref} align="center" justify="space-between" gap={{ base: 3, md: 8 }} role="img" aria-label="زين · ZAIN">
          <Wordmark paths={WORD_AR} viewBox="18 242 478 172" order={[0, 1, 2, 3]} inView={inView} w="38%" />
          <Box w="15%" flex="none"><LensMark color={C.bone} stroke={C.safe} play={inView} /></Box>
          <Wordmark paths={WORD_EN} viewBox="18 66 478 172" order={[0, 1, 2, 3, 4]} inView={inView} w="38%" />
        </Flex>
        <Flex mt={{ base: 12, md: 16 }} pt={6} borderTop="1px solid" borderColor={C.lineD} justify="space-between" align="center" wrap="wrap" gap={4} fontSize="sm" color={C.smoke}>
          <Text>© {new Date().getFullYear()} زين العابدين. جميع الحقوق محفوظة.</Text>
          <Flex gap={{ base: 5, md: 7 }} wrap="wrap">
            <Link as={RouterLink} to="/works" _hover={{ color: C.bone }}>كل الأعمال</Link>
            <Link href="#services" onClick={e => go(e, 'services')} _hover={{ color: C.bone }}>الخدمات</Link>
            <Link href={WHATSAPP} isExternal _hover={{ color: C.bone }}>واتساب</Link>
            <Link href="#home" onClick={e => go(e, 'home')} _hover={{ color: C.bone }}>العودة للأعلى ↑</Link>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}

/* ───────────── media ───────────── */
/* Cycles through a video's poster and preview frames while `active`. */
export function useFlipbook(frames, active, interval = 700) {
  const [i, setI] = useState(0);
  const key = frames.join('|');
  useEffect(() => {
    if (!active || frames.length < 2) { setI(0); return undefined; }
    frames.forEach(src => { const im = new window.Image(); im.src = src; });
    const t = setInterval(() => setI(x => (x + 1) % frames.length), interval);
    return () => clearInterval(t);
  }, [active, key, interval]); // eslint-disable-line react-hooks/exhaustive-deps
  return frames[Math.min(i, frames.length - 1)];
}

/* A work's picture: dominant-colour placeholder, thumb fades in, video frames flip while hovered. */
export function WorkMedia({ work, playing, sizes = 'thumb' }) {
  const frames = [work[sizes] || work.thumb, ...(playing ? work.frames : [])];
  const src = useFlipbook(frames, playing, 650);
  const [loaded, setLoaded] = useState(false);
  return (
    <Box position="absolute" inset={0} bg={work.color} overflow="hidden">
      <AnimatePresence initial={false}>
        <motion.img key={src} src={src} alt={work.kind === 'photo' ? work.title : ''} loading="lazy" decoding="async" draggable={false}
          onLoad={() => setLoaded(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0, transition: { duration: 0.45 } }} exit={{ opacity: 0, transition: { duration: 0.45 } }} />
      </AnimatePresence>
    </Box>
  );
}

export function FormatBadge({ work, ...rest }) {
  return (
    <Flex align="center" gap={2} fontFamily={F.mono} fontSize="0.6rem" letterSpacing="0.16em" color={C.bone}
      bg="rgba(13,12,12,.55)" backdropFilter="blur(6px)" px={2.5} py={1} rounded="full" dir="ltr" {...rest}>
      {work.kind === 'video' && <RecDot size="6px" />}
      <Text as="span" fontFamily={F.body} letterSpacing={0} fontSize="0.7rem" fontWeight={600}>{FORMAT_LABEL[work.format]}</Text>
      {work.kind === 'video' && <Text as="span">{clock(work.dur)}</Text>}
      {work.iphone && <Glyph name="phone" boxSize="12px" aria-label="بالجوال" />}
    </Flex>
  );
}

/* ───────────── viewer ───────────── */
const driveEmbed = id => `https://drive.google.com/file/d/${id}/preview`;
const STAGE_H = 'calc(100svh - 210px)';

function VideoSlide({ work, active, playing, onPlay }) {
  const frames = [work.src, ...work.frames];
  const src = useFlipbook(frames, active && !playing, 1600);
  const box = { w: `min(100%, calc(${STAGE_H} * ${work.ratio}))`, aspectRatio: `${work.w} / ${work.h}`, position: 'relative', bg: 'black' };
  if (playing && work.drive) {
    return (
      <Box {...box}>
        <iframe src={driveEmbed(work.drive)} title={work.title} allow="autoplay; fullscreen" allowFullScreen style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
      </Box>
    );
  }
  return (
    <Box {...box} overflow="hidden">
      <AnimatePresence initial={false}>
        <motion.img key={src} src={src} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.8 } }} exit={{ opacity: 0, transition: { duration: 0.8 } }} />
      </AnimatePresence>
      <Corners inset="14px" size="16px" />
      <Flex position="absolute" top="18px" left="22px" zIndex={2} align="center" gap={2} fontFamily={F.mono} fontSize="0.62rem" letterSpacing="0.16em" color={C.bone} dir="ltr">
        <RecDot size="6px" /> PREVIEW · {clock(work.dur)}
      </Flex>
      <Flex position="absolute" insetX={0} bottom={0} zIndex={2} direction="column" align="center" gap={3} pb={{ base: 5, md: 7 }} pt={16} px={4}
        bgGradient="linear(to-t, rgba(9,8,8,.85), transparent)">
        {work.drive ? (
          <Button onClick={onPlay} h="52px" px={7} rounded="full" bg={C.bone} color={C.night} gap={3} fontWeight={600} _hover={{ bg: '#fff' }}>
            <Glyph name="play" boxSize={4} /> {work.format === 'reel' ? 'شاهد الريلز' : 'شاهد الفيلم'}
          </Button>
        ) : (
          <>
            <Text fontSize="sm" color={C.bone} textAlign="center">لقطات من الفيديو. المقطع الكامل متاح عند الطلب.</Text>
            <Button as="a" href={waLink(`مرحباً زين، أبغى أشوف فيديو «${work.title}» كامل`)} target="_blank" rel="noopener noreferrer"
              h="48px" px={6} rounded="full" bg={C.bone} color={C.night} gap={2.5} fontWeight={600} _hover={{ bg: '#fff' }}>
              <Glyph name="chat" boxSize={4} /> اطلب المقطع كاملاً
            </Button>
          </>
        )}
      </Flex>
    </Box>
  );
}

function Viewer({ items, start, onClose }) {
  const [viewport, api] = useEmblaCarousel({ direction: 'rtl', startIndex: start, loop: items.length > 2, duration: 28 });
  const [cur, setCur] = useState(start);
  const [playing, setPlaying] = useState(null);
  const thumbs = useRef(null);
  useEffect(() => {
    if (!api) return undefined;
    const sync = () => { setCur(api.selectedScrollSnap()); setPlaying(null); };
    api.on('select', sync);
    return () => { api.off('select', sync); };
  }, [api]);
  useEffect(() => {
    const key = e => {
      if (e.key === 'ArrowLeft') api?.scrollNext();
      if (e.key === 'ArrowRight') api?.scrollPrev();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [api]);
  useEffect(() => {
    thumbs.current?.children[cur]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [cur]);
  const near = i => {
    const d = Math.abs(i - cur);
    return Math.min(d, items.length - d) <= 1;
  };
  const item = items[cur];
  const navBtn = { rounded: 'full', boxSize: '48px', variant: 'outline', color: C.bone, borderColor: 'rgba(238,234,227,.3)', _hover: { bg: 'whiteAlpha.100' }, flex: 'none' };
  return (
    <Flex direction="column" h="100svh">
      <Flex justify="space-between" align="center" px={{ base: 4, md: 8 }} py={{ base: 3, md: 5 }} gap={4}>
        <Flex align="baseline" gap={{ base: 3, md: 4 }} minW={0}>
          <Text fontFamily={F.mono} fontSize="xs" color={C.safe} dir="ltr" flex="none">{pad(cur + 1)} / {pad(items.length)}</Text>
          <Text fontFamily={F.display} fontWeight={600} fontSize={{ base: 'md', md: 'xl' }} noOfLines={1}>{item.title}</Text>
          <Text fontSize="sm" color={C.smoke} display={{ base: 'none', md: 'block' }} noOfLines={1}>
            {[item.client, FORMAT_LABEL[item.format], item.iphone && 'بالجوال'].filter(Boolean).join(' · ')}
          </Text>
        </Flex>
        <IconButton aria-label="إغلاق العارض" onClick={onClose} icon={<Glyph name="close" boxSize={5} />} {...navBtn} />
      </Flex>
      <Box ref={viewport} overflow="hidden" flex={1} minH={0}>
        <Flex h="100%" sx={{ touchAction: 'pan-y pinch-zoom' }}>
          {items.map((w, i) => (
            <Flex key={w.slug} flex="0 0 100%" minW={0} h="100%" align="center" justify="center" px={{ base: 3, md: 24 }}>
              {!near(i) ? null : w.kind === 'video' ? (
                <VideoSlide work={w} active={i === cur} playing={playing === w.slug} onPlay={() => setPlaying(w.slug)} />
              ) : (
                <Image src={w.src} alt={w.title} maxH={STAGE_H} maxW="100%" objectFit="contain" draggable={false} userSelect="none" bg={w.color} />
              )}
            </Flex>
          ))}
        </Flex>
      </Box>
      <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 8 }} py={{ base: 4, md: 5 }}>
        <IconButton aria-label="السابق" onClick={() => api?.scrollPrev()} icon={<Glyph name="arrow" boxSize={5} transform="scaleX(-1)" />} {...navBtn} />
        <Flex ref={thumbs} gap={2} overflowX="auto" px={1} py={1} minW={0} sx={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
          {items.map((w, i) => (
            <Box key={w.slug} as="button" type="button" aria-label={'انتقل إلى ' + w.title} onClick={() => api?.scrollTo(i)} flex="none"
              w={{ base: '40px', md: '52px' }} h={{ base: '40px', md: '44px' }} rounded="2px" overflow="hidden" outline="2px solid" outlineOffset="2px"
              outlineColor={i === cur ? C.safe : 'transparent'} opacity={i === cur ? 1 : 0.45} transition="opacity .3s, outline-color .3s" _hover={{ opacity: 1 }} bg={w.color}>
              <Image src={w.thumb} alt="" w="100%" h="100%" objectFit="cover" loading="lazy" />
            </Box>
          ))}
        </Flex>
        <IconButton aria-label="التالي" onClick={() => api?.scrollNext()} icon={<Glyph name="arrow" boxSize={5} />} {...navBtn} />
      </Flex>
    </Flex>
  );
}

/* view = { items, index } or null */
export function Lightbox({ view, onClose }) {
  const lenis = useLenis();
  const open = Boolean(view);
  useEffect(() => {
    if (!lenis || !open) return undefined;
    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);
  return (
    <Modal isOpen={open} onClose={onClose} size="full" motionPreset="scale">
      <ModalOverlay bg="rgba(9,8,8,.96)" />
      <ModalContent bg="transparent" color={C.bone} boxShadow="none" dir="rtl" fontFamily={F.body} m={0} rounded={0} data-lenis-prevent="" aria-label="عارض الأعمال">
        {open && <Viewer items={view.items} start={view.index} onClose={onClose} />}
      </ModalContent>
    </Modal>
  );
}

/* ───────────── cursor (laptop only) ───────────── */
function Cursor() {
  const [fine] = useMediaQuery('(hover: hover) and (pointer: fine)', { ssr: false });
  const reduced = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.45 });
  const [kind, setKind] = useState(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!fine || reduced) return undefined;
    const move = e => { x.set(e.clientX); y.set(e.clientY); setVisible(true); };
    const over = e => { const t = e.target.closest?.('[data-cursor]'); setKind(t ? t.getAttribute('data-cursor') : null); };
    const leave = () => setVisible(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [fine, reduced, x, y]);
  if (!fine || reduced) return null;
  const label = { view: 'عرض', play: 'تشغيل', open: 'افتح' }[kind];
  const size = label ? 84 : 12;
  return (
    <motion.div aria-hidden style={{ position: 'fixed', left: 0, top: 0, x: sx, y: sy, zIndex: 1500, pointerEvents: 'none' }}>
      <motion.div
        style={{ display: 'grid', placeItems: 'center', borderRadius: 999, mixBlendMode: label ? 'normal' : 'difference', color: C.night, fontFamily: F.display, fontWeight: 700, fontSize: 14 }}
        animate={{ width: size, height: size, x: -size / 2, y: -size / 2, backgroundColor: label ? C.safe : C.bone, opacity: visible && kind !== 'hide' ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
        {label}
      </motion.div>
    </motion.div>
  );
}

/* ───────────── page shell ───────────── */
function ScrollManager({ page }) {
  const lenis = useLenis();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (page === 'home') {
      try { sessionStorage.setItem('astra-home', pathname); } catch { /* storage may be blocked */ }
    }
  }, [page, pathname]);
  useEffect(() => {
    let timer;
    if (!hash) {
      window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
    } else {
      /* wait for pinned sections to measure themselves before jumping */
      timer = setTimeout(() => {
        const el = document.getElementById(hash.slice(1));
        if (!el) return;
        if (lenis) lenis.scrollTo(el, { immediate: true, force: true });
        else el.scrollIntoView();
      }, 260);
    }
    return () => clearTimeout(timer);
  }, [pathname, hash, lenis]);
  return null;
}

export function AstraPage({ page, children }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = C.night;
    return () => { document.body.style.background = prev; };
  }, []);
  const content = (
    <MotionConfig reducedMotion="user">
      <ScrollManager page={page} />
      <Box dir="rtl" lang="ar" bg={C.night} color={C.bone} fontFamily={F.body} overflowX="clip" minH="100svh"
        sx={{ '& :focus-visible': { outline: `2px solid ${C.safe}`, outlineOffset: '3px' }, '& ::selection': { background: C.safe, color: C.night } }}>
        <Header page={page} />
        {children}
        <Footer />
        <Cursor />
      </Box>
    </MotionConfig>
  );
  return reduced ? content : <ReactLenis root options={{ lerp: 0.1 }}>{content}</ReactLenis>;
}
