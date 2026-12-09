import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Accordion, AccordionButton, AccordionIcon, AccordionItem, AccordionPanel,
  Box, Button, Container, Flex, Grid, Heading, Image, Link, Text, VisuallyHidden, useBreakpointValue, useMediaQuery,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import {
  AnimatePresence, animate, motion, useAnimationFrame, useInView, useMotionTemplate, useMotionValue, useMotionValueEvent,
  useReducedMotion, useScroll, useSpring, useTransform, useVelocity,
} from 'framer-motion';
import NumberFlow from '@number-flow/react';
import logos from '../images/logos.png';
import portrait from '../images/me.png';
import { C, EASE, F, MBox, MImg, MLi, WHATSAPP, calm, drip, grain, pad, pulse, shell, wrap } from '../astra/tokens';
import { LensMark, PUPIL_RATIO } from '../astra/LensMark';
import {
  AstraPage, Corners, Eyebrow, FocusText, FormatBadge, Glyph, Lightbox, RecDot, WorkMedia, useGo,
} from '../astra/kit';
import { CAT, CATS, HERO, HIGHLIGHTS, SERVICES, WORK, WORKS } from '../astra/works';

const MANIFESTO = 'لا أبحث عن الصورة المثالية، أبحث عن اللحظة الصادقة. بخار القهوة قبل أن يتلاشى، وغبار الغروب فوق الكثبان، والنظرة التي تسبق الابتسامة بثانية. هذه هي الحكايات التي أصوّرها.';
const MANIFESTO_ACCENT = new Set(['الصادقة.', 'الحكايات']);
/* Client logos live in one sprite (images/logos.png): [y0, y1, x0, x1] per row. */
const SPRITE = { w: 1699, h: 544, rows: [[0, 90, 0, 1698], [150, 260, 1, 1695], [317, 415, 0, 1698], [473, 543, 551, 1147]] };

/* ───────────────────────── Hero: "look through the lens" ─────────────────────────
   The logo sits in the middle; its pupil is a window onto the work. Scrolling pulls
   focus: the camera flies through the pupil until the photo fills the screen. */
function Timecode() {
  const ref = useRef(null);
  useAnimationFrame(t => {
    if (!ref.current) return;
    const f = Math.floor(t / (1000 / 24));
    ref.current.textContent = [Math.floor(f / 86400), Math.floor(f / 1440) % 60, Math.floor(f / 24) % 60, f % 24].map(pad).join(':');
  });
  return <span ref={ref}>00:00:00:00</span>;
}

function FlankWord({ children, delay, caption, latin, dot }) {
  return (
    <Box>
      <Text as="span" display="block" aria-hidden fontFamily={F.display} fontWeight={800} lineHeight={1.08}
        fontSize={{ base: 'clamp(2.6rem, 13vw, 4rem)', md: 'clamp(3rem, 6.3vw, 7.6rem)' }}>
        <motion.span style={{ display: 'inline-block' }}
          initial={{ opacity: 0, y: 26, filter: 'blur(14px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay, duration: 1.3, ease: EASE } }}>
          {children}{dot && <span style={{ color: C.safe }}>.</span>}
        </motion.span>
      </Text>
      {caption && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: delay + 0.6, duration: 1 } }}>
          <Text mt={{ base: 2, md: 4 }} color={C.smoke} display={latin ? { base: 'none', md: 'block' } : 'block'}
            {...(latin ? { fontFamily: F.mono, fontSize: '0.68rem', letterSpacing: '0.18em', dir: 'ltr' } : { fontSize: { base: 'sm', md: 'md' } })}>
            {caption}
          </Text>
        </motion.div>
      )}
    </Box>
  );
}

function Hero() {
  const reduced = useReducedMotion();
  const go = useGo();
  const isDesktop = useBreakpointValue({ base: false, md: true }, { ssr: false }) ?? false;
  const desk = useRef(isDesktop);
  desk.current = isDesktop;
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const lensRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const one = useMotionValue(1);
  const zero = useMotionValue(0);
  const pRaw = useTransform(scrollYProgress, [0, 0.7], [0, 1]);
  const p = reduced ? one : pRaw;
  const geo = useMotionValue({ cx: 0, cy: 0, r0: 0, ratio: 1 });
  const opening = useMotionValue(reduced ? 1 : 0);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const lens = lensRef.current;
    if (!stage || !lens) return undefined;
    const measure = () => {
      const s = stage.getBoundingClientRect();
      const b = lens.getBoundingClientRect();
      const cx = b.left - s.left + b.width / 2;
      const cy = b.top - s.top + b.height / 2;
      const r0 = b.width * PUPIL_RATIO;
      const far = Math.hypot(Math.max(cx, s.width - cx), Math.max(cy, s.height - cy)) + 8;
      geo.set({ cx, cy, r0, ratio: r0 > 0 ? far / r0 : 1 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(lens);
    return () => ro.disconnect();
  }, [geo]);

  useEffect(() => {
    if (reduced) return undefined;
    const a = animate(opening, 1, { delay: 1.15, duration: 1.3, ease: EASE });
    return () => a.stop();
  }, [opening, reduced]);

  const zoom = useTransform([p, geo], ([v, g]) => Math.pow(g.ratio, v));
  const clip = useTransform([p, geo, opening], ([v, g, a]) => `circle(${(g.r0 * a * Math.pow(g.ratio, v)).toFixed(1)}px at ${g.cx}px ${g.cy}px)`);
  const spin = useTransform(p, [0, 1], [0, 110]);
  const logoOpacity = useTransform(p, [0, 0.3, 0.55], [1, 1, 0]);
  const photoScale = useTransform(p, [0, 1], [1.35, 1]);
  const blurPx = useTransform(p, [0, 0.55], [8, 0]);
  const photoFilter = useMotionTemplate`blur(${blurPx}px)`;
  const exit = useTransform(p, [0, 0.3], [0, 1]);
  const flankOpacity = useTransform(p, [0, 0.22], [1, 0]);
  const aX = useTransform(exit, v => (desk.current ? v * window.innerWidth * 0.16 : 0));
  const aY = useTransform(exit, v => (desk.current ? 0 : -v * window.innerHeight * 0.14));
  const bX = useTransform(exit, v => (desk.current ? -v * window.innerWidth * 0.16 : 0));
  const bY = useTransform(exit, v => (desk.current ? 0 : v * window.innerHeight * 0.14));
  const endRaw = useTransform(scrollYProgress, [0.6, 0.8], [0, 1]);
  const endOpacity = reduced ? one : endRaw;
  const endY = useTransform(endOpacity, [0, 1], [36, 0]);
  const endEvents = useTransform(endOpacity, o => (o > 0.4 ? 'auto' : 'none'));
  const hintRaw = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const hintOpacity = reduced ? zero : hintRaw;
  const hudOpacity = useTransform(p, [0, 1], [0.55, 0.9]);

  const inView = useInView(stageRef, { amount: 0.3 });
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return undefined;
    const t = setInterval(() => setFrame(f => (f + 1) % HERO.length), 3600);
    return () => clearInterval(t);
  }, [inView, reduced]);
  const current = HERO[frame];

  return (
    <Box as="section" id="home" ref={sectionRef} aria-labelledby="hero-title" position="relative" bg={C.night}
      h={reduced ? '100svh' : { base: '250svh', md: '290vh' }}>
      <VisuallyHidden as="h1" id="hero-title">زين العابدين، مصوّر فوتوغرافي وصانع أفلام. لكل لقطة حكاية.</VisuallyHidden>
      <Box ref={stageRef} position="sticky" top={0} h="100svh" overflow="hidden" color={C.bone} sx={grain}>
        {/* the work, seen through the pupil */}
        <MBox position="absolute" inset={0} bg={C.coal} style={{ clipPath: reduced ? 'none' : clip }}>
          <MBox position="absolute" inset={0} style={{ scale: photoScale, filter: photoFilter }}>
            <AnimatePresence initial={false}>
              <motion.img key={current.slug} src={current.src} alt="" draggable={false}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1, transition: { duration: 1.6, ease: EASE } }}
                exit={{ opacity: 0, transition: { duration: 1.2 } }} />
            </AnimatePresence>
          </MBox>
          <MBox position="absolute" inset={0} pointerEvents="none" style={{ opacity: endOpacity }}
            bgGradient="linear(to-t, rgba(13,12,12,.95) 0%, rgba(13,12,12,.82) 30%, rgba(13,12,12,.3) 58%, rgba(13,12,12,.4) 100%)" />
        </MBox>

        {/* composition: "لكل لقطة" | lens | "حكاية" — side by side on laptop, stacked on phone */}
        <Grid position="absolute" inset={0} zIndex={1} pt={{ base: '84px', md: '96px' }} pb={{ base: '76px', md: '88px' }} px={{ base: 5, md: 10 }}
          templateColumns={{ base: '1fr', md: '1fr auto 1fr' }} templateRows={{ base: '1fr auto 1fr', md: '1fr' }}
          alignItems="center" justifyItems="center" columnGap="3vw" rowGap={{ base: 5, md: 0 }} pointerEvents="none">
          <MBox style={{ x: aX, y: aY, opacity: flankOpacity }} justifySelf={{ md: 'end' }} alignSelf={{ base: 'end', md: 'center' }} textAlign={{ base: 'center', md: 'end' }}>
            <FlankWord delay={0.45} latin caption="ZAIN ALABDIN — PHOTOGRAPHER & FILMMAKER">لكل لقطة</FlankWord>
          </MBox>
          <Box ref={lensRef} position="relative" flex="none" w={{ base: 'min(66vw, 36svh)', md: 'min(54vh, 32vw)' }} h={{ base: 'min(66vw, 36svh)', md: 'min(54vh, 32vw)' }}>
            <MBox position="absolute" inset={0} willChange="transform" style={{ scale: zoom, opacity: logoOpacity }}>
              <LensMark color={C.bone} stroke={C.safe} spin={spin} showPupil={false} delay={0.1} />
            </MBox>
          </Box>
          <MBox style={{ x: bX, y: bY, opacity: flankOpacity }} justifySelf={{ md: 'start' }} alignSelf={{ base: 'start', md: 'center' }} textAlign={{ base: 'center', md: 'start' }}>
            <FlankWord delay={0.65} dot caption="تصوير فوتوغرافي · أفلام · ريلز">حكاية</FlankWord>
          </MBox>
        </Grid>

        {/* viewfinder HUD */}
        <MBox position="absolute" zIndex={2} pointerEvents="none" top={{ base: '78px', md: '94px' }} bottom={{ base: 3, md: 5 }} insetX={{ base: 3, md: 5 }} style={{ opacity: hudOpacity }}>
          <Corners inset={0} size="20px" />
        </MBox>
        <MBox position="absolute" zIndex={2} bottom={{ base: '62px', md: '74px' }} insetX={0} display="flex" flexDirection="column" alignItems="center" gap={3}
          pointerEvents="none" style={{ opacity: hintOpacity }}>
          <Text fontSize="sm" color={C.smoke}>مرّر لضبط التركيز</Text>
          <Box w="1px" h="34px" bg={C.lineD} overflow="hidden" position="relative">
            <Box position="absolute" insetX={0} top={0} h="40%" bg={C.bone} animation={`${drip} 1.8s cubic-bezier(.65,0,.35,1) infinite`} sx={calm} />
          </Box>
        </MBox>
        <Flex position="absolute" zIndex={2} bottom={{ base: 5, md: 7 }} insetX={{ base: 6, md: 10 }} justify="space-between" align="center" dir="ltr"
          fontFamily={F.mono} fontSize="0.66rem" letterSpacing="0.14em" color="rgba(238,234,227,.78)" pointerEvents="none">
          <Flex align="center" gap={2}><RecDot /> REC <Timecode /></Flex>
          <Text display={{ base: 'none', md: 'block' }}>ISO 100 · f/1.8 · 1/250 · 4K 24P</Text>
          <Text>{pad(frame + 1)} / {pad(HERO.length)}</Text>
        </Flex>

        {/* after focus: the statement + calls to action */}
        <MBox position="absolute" zIndex={2} insetX={0} bottom={{ base: '64px', md: '84px' }} style={{ opacity: endOpacity, y: endY, pointerEvents: endEvents }}>
          <Container {...shell}>
            <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ base: 'start', md: 'end' }} gap={{ base: 6, md: 10 }}>
              <Box maxW="44rem">
                <Flex align="center" gap={2.5} mb={3} fontSize="sm" color={C.bone} minH="1.6em">
                  <RecDot />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={current.slug} initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                      {current.title} — {CAT[current.cat].label}
                    </motion.span>
                  </AnimatePresence>
                </Flex>
                <Text fontFamily={F.display} fontWeight={700} lineHeight={1.25} fontSize={{ base: '1.85rem', md: 'clamp(2.2rem, 3.6vw, 3.7rem)' }}>
                  أوثّق الضوء كما يُحَس، واللحظة كما حدثت.
                </Text>
              </Box>
              <Flex gap={3} flex="none">
                <Button as="a" href="#work" onClick={e => go(e, 'work')} h="52px" px={7} rounded="full" bg={C.bone} color={C.night} fontWeight={600} _hover={{ bg: '#fff' }} gap={2}>
                  شاهد الأعمال <Glyph name="arrow" boxSize={4} />
                </Button>
                <Button as="a" href="#contact" onClick={e => go(e, 'contact')} h="52px" px={6} rounded="full" variant="outline" color={C.bone} borderColor="rgba(238,234,227,.4)" fontWeight={500} _hover={{ bg: 'whiteAlpha.100' }}>
                  احجز جلسة
                </Button>
              </Flex>
            </Flex>
          </Container>
        </MBox>
      </Box>
    </Box>
  );
}

/* ───────────────────────── Work: a roll of film in five chapters ─────────────────────────
   Vertical scroll drives the roll sideways (pinned). Each category opens with a chapter
   card, followed by its strongest frames at their real proportions. */
const FRAME_H = { base: 'min(48svh, 420px)', md: 'min(54vh, 600px)' };
/* a frame is as tall as the roll allows unless that would make it too wide; then it gets shorter
   instead of being cropped, so a 16:9 film stays 16:9 on a phone */
const frameW = ratio => ({ base: `min(calc(min(48svh, 420px) * ${ratio}), 84vw)`, md: `min(calc(min(54vh, 600px) * ${ratio}), 52vw)` });
const frameH = ratio => ({ base: `min(48svh, 420px, calc(84vw / ${ratio}))`, md: `min(54vh, 600px, calc(52vw / ${ratio}))` });
/* the roll travels faster than the page scrolls, so five chapters don't feel like a marathon */
const ROLL_SPEED = 1.4;
const SPROCKETS = { backgroundImage: 'linear-gradient(90deg, rgba(238,234,227,.13) 0 12px, transparent 12px)', backgroundSize: '24px 100%' };
const STRIP = CATS.map(cat => ({ cat, works: HIGHLIGHTS[cat.id].map(slug => WORK[slug]) }));
const STRIP_WORKS = STRIP.flatMap(c => c.works);
const COUNT = Object.fromEntries(CATS.map(c => [c.id, WORKS.filter(w => w.cat === c.id).length]));

function ChapterCard({ cat, index, cardRef }) {
  return (
    <Flex ref={cardRef} flex="none" direction="column" justify="space-between" mt="22px" h={FRAME_H} w={{ base: '64vw', md: '23vw' }} maxW="360px"
      borderRight="1px solid" borderColor="rgba(238,234,227,.22)" pr={{ base: 5, md: 7 }}>
      <Box>
        <Text fontFamily={F.mono} fontSize="0.62rem" letterSpacing="0.2em" color={C.safe} dir="ltr" textAlign="right">CHAPTER {pad(index + 1)}</Text>
        <Text fontFamily={F.display} fontWeight={200} lineHeight={1} mt={2} dir="ltr" textAlign="right" color="rgba(238,234,227,.18)"
          fontSize={{ base: '4.2rem', md: 'clamp(4.5rem, 7vw, 7rem)' }}>{pad(index + 1)}</Text>
      </Box>
      <Box>
        <Text fontFamily={F.display} fontWeight={700} fontSize={{ base: '1.6rem', md: 'clamp(1.7rem, 2.2vw, 2.3rem)' }} lineHeight={1.25}>{cat.label}</Text>
        <Text mt={3} color={C.smoke} fontSize="sm" lineHeight={1.8}>{cat.line}</Text>
      </Box>
      <Link as={RouterLink} to={`/works?cat=${cat.id}`} data-cursor="open" display="flex" alignItems="center" justifyContent="space-between" gap={3} py={3}
        borderTop="1px solid" borderColor={C.lineD} fontWeight={600} _hover={{ color: C.safe, textDecoration: 'none' }}>
        <Box as="span">كل أعمال القسم <Box as="span" fontFamily={F.mono} fontSize="xs" color={C.smoke} me={1}>({COUNT[cat.id]})</Box></Box>
        <Glyph name="arrow" boxSize={4} />
      </Link>
    </Flex>
  );
}

function FilmFrame({ work, index, total, progress, onOpen }) {
  const [hover, setHover] = useState(false);
  const isVideo = work.kind === 'video';
  const shift = useTransform(progress, [(index - 1.5) / total, (index + 1.5) / total], ['-5%', '5%']);
  return (
    <Box as="figure" m={0} flex="none" cursor="pointer" role="group" data-cursor={isVideo ? 'play' : 'view'}
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <Flex dir="ltr" justify="space-between" fontFamily={F.mono} fontSize="0.6rem" letterSpacing="0.2em" color={C.safe} opacity={0.85} mb={2}>
        <Text>ZAIN 400</Text><Text>▸ {pad(index + 1)}A</Text>
      </Flex>
      <Box as="button" type="button" onClick={onOpen} display="block" position="relative" overflow="hidden" h={frameH(work.ratio)} w={frameW(work.ratio)} rounded="2px" bg={work.color}
        aria-label={`${isVideo ? 'معاينة' : 'عرض'} ${work.title}`}>
        <Box position="absolute" inset="0 -5%" transition="transform 1s cubic-bezier(.22,1,.36,1)" _groupHover={{ transform: 'scale(1.05)' }}>
          <MBox position="absolute" inset={0} style={{ x: shift }}>
            <WorkMedia work={work} playing={hover && isVideo} sizes="src" />
          </MBox>
        </Box>
        <Box position="absolute" inset={0} bgGradient="linear(to-t, rgba(13,12,12,.55), transparent 40%)" />
        <FormatBadge work={work} position="absolute" top={3} right={3} />
        {isVideo && (
          <Flex position="absolute" inset={0} align="center" justify="center" pointerEvents="none">
            <Flex boxSize={{ base: '54px', md: '64px' }} rounded="full" align="center" justify="center" bg="rgba(238,234,227,.14)" backdropFilter="blur(8px)"
              border="1px solid rgba(238,234,227,.35)" transition="transform .5s cubic-bezier(.22,1,.36,1), opacity .4s" opacity={hover ? 0 : 1} _groupHover={{ transform: 'scale(1.12)' }}>
              <Glyph name="play" boxSize={5} />
            </Flex>
          </Flex>
        )}
      </Box>
      <Flex as="figcaption" mt={3} justify="space-between" align="baseline" gap={4}>
        <Text fontFamily={F.display} fontWeight={600} fontSize={{ base: 'lg', md: 'xl' }} transition="color .3s" _groupHover={{ color: '#fff' }} noOfLines={1}>{work.title}</Text>
        <Text fontSize="sm" color={C.smoke} flex="none">{work.client || CAT[work.cat].label}</Text>
      </Flex>
    </Box>
  );
}

function Work({ onOpen }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const chapterRefs = useRef([]);
  const offsets = useRef([]);
  const distRef = useRef(0);
  const [dist, setDist] = useState(0);
  const distMV = useMotionValue(0);
  const total = STRIP_WORKS.length;

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const measure = () => {
      const d = Math.max(0, el.offsetWidth - document.documentElement.clientWidth);
      const t = el.getBoundingClientRect();
      offsets.current = chapterRefs.current.map(c => (c ? t.right - c.getBoundingClientRect().right : 0));
      distRef.current = d;
      setDist(d);
      distMV.set(d);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [distMV]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform([scrollYProgress, distMV], ([v, d]) => v * d);
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', v => {
    const seen = v * distRef.current + window.innerWidth * 0.55;
    let c = 0;
    offsets.current.forEach((o, i) => { if (seen >= o) c = i; });
    setChapter(c);
  });

  let n = -1;
  return (
    <Box as="section" id="work" ref={sectionRef} aria-labelledby="work-title" position="relative" bg={C.night} color={C.bone} h={`calc(100svh + ${Math.round(dist / ROLL_SPEED)}px)`}>
      <Flex position="sticky" top={0} h="100svh" overflow="hidden" direction="column" sx={grain}>
        <Container {...shell} pt={{ base: '92px', md: '116px' }}>
          <Flex justify="space-between" align="end" gap={6}>
            <Box>
              <Eyebrow index="01">أعمال مختارة</Eyebrow>
              <FocusText id="work-title" fontSize={{ base: '2.1rem', md: 'clamp(2.6rem, 4.2vw, 4.4rem)' }}>خمسة فصول من الأرشيف</FocusText>
            </Box>
            <Box display={{ base: 'none', md: 'block' }} textAlign="left" lineHeight={1} flex="none">
              <Text fontFamily={F.mono} fontSize="0.66rem" letterSpacing="0.2em" color={C.smoke} mb={2} dir="ltr">CHAPTER</Text>
              <Flex align="baseline" gap={4} justify="flex-end">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={chapter} style={{ fontFamily: F.display, fontWeight: 600, fontSize: '1.15rem' }}
                    initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.35 }}>
                    {CATS[chapter].label}
                  </motion.span>
                </AnimatePresence>
                <Text fontFamily={F.mono} fontSize="clamp(2.6rem, 4vw, 4rem)" fontWeight={300} dir="ltr">
                  <NumberFlow value={chapter + 1} format={{ minimumIntegerDigits: 2 }} locales="en-US" />
                  <Box as="span" color={C.smoke} fontSize="0.4em"> / {pad(CATS.length)}</Box>
                </Text>
              </Flex>
            </Box>
          </Flex>
        </Container>
        <Flex flex={1} minH={0} align="center">
          <MBox style={{ x }} position="relative" w="max-content" py={6}>
            <Box position="absolute" top={0} insetX={0} h="8px" sx={SPROCKETS} />
            <Flex ref={trackRef} w="max-content" gap={{ base: 4, md: 8 }} px={{ base: 5, md: 10, lg: 14 }} align="center">
              {STRIP.map(({ cat, works }, ci) => (
                <Fragment key={cat.id}>
                  <ChapterCard cat={cat} index={ci} cardRef={el => { chapterRefs.current[ci] = el; }} />
                  {works.map(work => {
                    n += 1;
                    const k = n;
                    return <FilmFrame key={work.slug} work={work} index={k} total={total} progress={scrollYProgress} onOpen={() => onOpen({ items: STRIP_WORKS, index: k })} />;
                  })}
                </Fragment>
              ))}
              <Flex flex="none" direction="column" justify="space-between" mt="22px" h={FRAME_H} w={{ base: '72vw', md: '28vw' }} maxW="420px"
                border="1px dashed" borderColor="rgba(238,234,227,.25)" rounded="2px" p={{ base: 6, md: 8 }}>
                <Text fontFamily={F.mono} fontSize="0.62rem" letterSpacing="0.2em" color={C.safe} dir="ltr" textAlign="left">END OF ROLL</Text>
                <Box>
                  <Text fontFamily={F.display} fontWeight={700} fontSize={{ base: '1.6rem', md: '2rem' }} lineHeight={1.3}>الأرشيف كامل</Text>
                  <Text mt={2} color={C.smoke} fontSize="sm" lineHeight={1.8}>{WORKS.length} عملاً مختاراً بين صورة وريلز وفيلم، مقسّمة حسب المجال.</Text>
                </Box>
                <Button as={RouterLink} to="/works" data-cursor="open" h="50px" rounded="full" bg={C.bone} color={C.night} fontWeight={600} gap={2.5} _hover={{ bg: '#fff' }}>
                  تصفّح كل الأعمال <Glyph name="arrow" boxSize={4} />
                </Button>
              </Flex>
            </Flex>
            <Box position="absolute" bottom={0} insetX={0} h="8px" sx={SPROCKETS} />
          </MBox>
        </Flex>
        <Container {...shell} pb={{ base: 5, md: 7 }}>
          <Flex align="center" gap={4} fontSize="xs" color={C.smoke}>
            <Text display={{ md: 'none' }} color={C.bone} fontWeight={600} flex="none">
              <Box as="span" fontFamily={F.mono} color={C.safe} me={2}>{pad(chapter + 1)}</Box>{CATS[chapter].label}
            </Text>
            <Box flex={1} h="1px" bg={C.lineD} position="relative">
              <MBox position="absolute" inset={0} bg={C.bone} style={{ scaleX: scrollYProgress, originX: 1 }} />
            </Box>
            <Link as={RouterLink} to="/works" flex="none" color={C.bone} fontWeight={500} _hover={{ color: C.safe }}>كل الأعمال</Link>
          </Flex>
        </Container>
      </Flex>
    </Box>
  );
}

/* ───────────────────────── Clients: velocity marquee ───────────────────────── */
function Strip({ row, h, gap }) {
  const [y0, y1, x0, x1] = SPRITE.rows[row];
  const s = h / (y1 - y0 + 1);
  return (
    <Box flex="none" h={`${h}px`} w={`${(x1 - x0 + 1) * s}px`} mr={`${gap}px`} bgImage={`url(${logos})`} bgRepeat="no-repeat"
      bgSize={`${SPRITE.w * s}px ${SPRITE.h * s}px`} bgPosition={`${-x0 * s}px ${-y0 * s}px`} />
  );
}

function Lane({ rows, h, speed }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref);
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const dir = useRef(1);
  useAnimationFrame((_, delta) => {
    if (reduced || !inView) return;
    let by = dir.current * speed * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1; else if (f > 0) dir.current = 1;
    by += dir.current * by * f;
    base.set(base.get() + by);
  });
  const x = useTransform(base, v => `${wrap(-50, 0, v)}%`);
  const gap = Math.round(h * 1.6);
  return (
    <Box ref={ref} overflow="hidden" dir="ltr" py={{ base: 3, md: 4 }} opacity={0.8} _hover={{ opacity: 1 }} transition="opacity .4s"
      sx={{ maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)' }}>
      <MBox display="flex" w="max-content" style={{ x }}>
        {[...rows, ...rows].map((r, i) => <Strip key={i} row={r} h={h} gap={gap} />)}
      </MBox>
    </Box>
  );
}

function Clients() {
  const h = useBreakpointValue({ base: 30, md: 48 }, { ssr: false }) ?? 30;
  return (
    <Box as="section" id="clients" aria-labelledby="clients-title" position="relative" bg={C.night} color={C.bone} py={{ base: 16, md: 24 }}
      borderTop="1px solid" borderColor={C.lineD} overflow="hidden">
      <Container {...shell}>
        <Flex justify="space-between" align={{ base: 'start', md: 'end' }} direction={{ base: 'column', md: 'row' }} gap={5} mb={{ base: 10, md: 14 }}>
          <Box>
            <Eyebrow index="02">شركاء الثقة</Eyebrow>
            <FocusText id="clients-title" fontSize={{ base: '2.1rem', md: 'clamp(2.6rem, 4.2vw, 4.4rem)' }}>جهات وثقت بعدستي</FocusText>
          </Box>
          <Text maxW="26rem" color={C.smoke} lineHeight={1.9}>وزارات وهيئات وعلامات تجارية اختارتني لتوثيق مشاريعها وفعالياتها بالصورة والفيلم.</Text>
        </Flex>
      </Container>
      <Box role="img" aria-label="شعارات جهات تعامل معها زين، منها وزارة الثقافة ووزارة الداخلية وصندوق الاستثمارات العامة ومطار الملك سلمان الدولي وكأس العالم للرياضات الإلكترونية">
        <Lane rows={[0, 2]} h={h} speed={-1.6} />
        <Lane rows={[1, 3]} h={h} speed={1.6} />
      </Box>
    </Box>
  );
}

/* ───────────────────────── Services: depth of field ─────────────────────────
   The row you point at (or the one in the middle of the phone screen) comes into
   focus, the others soften. On laptop a print of that work follows the cursor.
   Every service opens the works page already filtered to it. */
function ServiceRow({ s, i, active, setActive, fine }) {
  const ref = useRef(null);
  const centered = useInView(ref, { margin: '-46% 0px -46% 0px' });
  useEffect(() => { if (!fine && centered) setActive(s.id); }, [centered, fine, s.id, setActive]);
  const on = active === s.id;
  const dim = active && !on;
  const img = WORK[s.img];
  return (
    <MLi ref={ref} onPointerEnter={() => fine && setActive(s.id)} borderTop="1px solid" borderColor={C.lineL}
      animate={{ opacity: dim ? 0.3 : 1, filter: dim ? 'blur(2px)' : 'blur(0px)', transition: { duration: 0.5, ease: EASE } }}>
      <Link as={RouterLink} to={s.to} data-cursor="open" display="block" py={{ base: 5, md: 7 }} _hover={{ textDecoration: 'none' }}
        aria-label={`${s.title}: شاهد الأعمال`}>
        <Grid templateColumns={{ base: 'auto minmax(0,1fr) auto', md: '72px minmax(0,1.2fr) minmax(0,1fr) 44px' }} columnGap={{ base: 4, md: 8 }} alignItems="center">
          <Text fontFamily={F.mono} fontSize="xs" dir="ltr" color={on ? C.safe : C.ash} transition="color .3s" alignSelf={{ base: 'start', md: 'center' }} pt={{ base: 2, md: 0 }}>{pad(i + 1)}</Text>
          <Box>
            <Heading as="h3" fontFamily={F.display} fontWeight={700} lineHeight={1.15} fontSize={{ base: '1.6rem', sm: '2.1rem', md: 'clamp(2rem, 3.1vw, 3.4rem)' }}>{s.title}</Heading>
            <Text display={{ md: 'none' }} mt={2} fontSize="sm" color={C.ash} lineHeight={1.8}>{s.desc}</Text>
          </Box>
          <Box display={{ base: 'none', md: 'block' }}>
            <Text color={C.ash} lineHeight={1.85}>{s.desc}</Text>
            <Flex gap={2} mt={3} wrap="wrap">
              {s.tags.map(t => <Text key={t} fontSize="xs" px={3} py={1} rounded="full" border="1px solid" borderColor={C.lineL}>{t}</Text>)}
            </Flex>
          </Box>
          <Box display={{ base: 'block', md: 'none' }} w="64px" h="80px" overflow="hidden" rounded="2px" bg={img.color}>
            <Image src={img.thumb} alt="" w="100%" h="100%" objectFit="cover" loading="lazy" />
          </Box>
          <Flex display={{ base: 'none', md: 'flex' }} boxSize="44px" rounded="full" align="center" justify="center" border="1px solid"
            borderColor={on ? C.ink : C.lineL} bg={on ? C.ink : 'transparent'} color={on ? C.paper : C.ink} transition="all .35s">
            <Glyph name="arrow" boxSize={4} transform={on ? 'rotate(45deg)' : 'none'} transition="transform .35s" />
          </Flex>
        </Grid>
      </Link>
    </MLi>
  );
}

function Services() {
  const [fine] = useMediaQuery('(hover: hover) and (pointer: fine)', { ssr: false });
  const [active, setActive] = useState(null);
  const [hovering, setHovering] = useState(false);
  const listRef = useRef(null);
  const listInView = useInView(listRef, { margin: '-30% 0px -30% 0px' });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 240, damping: 26, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 240, damping: 26, mass: 0.6 });
  const rot = useSpring(useTransform(useVelocity(sx), [-1600, 1600], [-12, 12], { clamp: true }), { stiffness: 200, damping: 30 });
  useEffect(() => { if (!fine && !listInView) setActive(null); }, [fine, listInView]);
  const current = SERVICES.find(s => s.id === active);
  const show = fine && hovering && current;
  return (
    <Box as="section" id="services" aria-labelledby="services-title" bg={C.paper} color={C.ink} py={{ base: 20, md: 32 }}>
      <Container {...shell}>
        <Grid templateColumns={{ base: '1fr', md: '1.2fr 1fr' }} gap={{ base: 5, md: 10 }} alignItems="end" mb={{ base: 10, md: 16 }}>
          <Box>
            <Eyebrow index="03" light>الخدمات</Eyebrow>
            <FocusText id="services-title" fontSize={{ base: '2.3rem', md: 'clamp(2.8rem, 4.8vw, 5rem)' }}>وش أقدر أصوّر لك؟</FocusText>
          </Box>
          <Text color={C.ash} fontSize={{ base: 'md', md: 'lg' }} lineHeight={1.9} maxW="30rem">
            ست خدمات تغطي الصورة والفيديو، من لقطة منتج واحدة إلى فيلم فعالية كامل. اختر الخدمة وشاهد أعمالها مباشرة.
          </Text>
        </Grid>
        <Box ref={listRef} as="ol" listStyleType="none" m={0} position="relative" borderBottom="1px solid" borderColor={C.lineL}
          onPointerEnter={() => fine && setHovering(true)}
          onPointerLeave={() => { setHovering(false); setActive(null); }}
          onPointerMove={e => {
            if (!fine) return;
            const r = listRef.current.getBoundingClientRect();
            mx.set(e.clientX - r.left - 150);
            my.set(e.clientY - r.top - 190);
          }}>
          {SERVICES.map((s, i) => <ServiceRow key={s.id} s={s} i={i} active={active} setActive={setActive} fine={fine} />)}
          {fine && (
            <MBox position="absolute" top={0} left={0} w="300px" h="380px" pointerEvents="none" zIndex={2} overflow="hidden" rounded="2px" bg={C.brand}
              boxShadow="0 40px 80px -30px rgba(0,0,0,.5)" style={{ x: sx, y: sy, rotate: rot }} initial={false}
              animate={{ scale: show ? 1 : 0.4, opacity: show ? 1 : 0, transition: { duration: 0.45, ease: EASE } }}>
              <AnimatePresence initial={false}>
                {current && (
                  <motion.img key={current.id} src={WORK[current.img].thumb} alt=""
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }}
                    animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, transition: { duration: 0.75, ease: EASE } }}
                    exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.25 } }} />
                )}
              </AnimatePresence>
              <Corners inset="12px" size="14px" color="rgba(255,255,255,.8)" />
            </MBox>
          )}
        </Box>
      </Container>
    </Box>
  );
}

/* ───────────────────────── About: manifesto + portrait ───────────────────────── */
function ManifestoWord({ progress, range, children, accent }) {
  const opacity = useTransform(progress, range, [0.13, 1]);
  const blur = useTransform(progress, range, [5, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  return <motion.span style={{ display: 'inline-block', opacity, filter, color: accent ? C.safe : undefined }}>{children}</motion.span>;
}

function Manifesto() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.82', 'end 0.45'] });
  const one = useMotionValue(1);
  const progress = reduced ? one : scrollYProgress;
  const words = MANIFESTO.split(' ');
  return (
    <Text ref={ref} fontFamily={F.display} fontWeight={600} lineHeight={1.5} maxW="62rem" fontSize={{ base: '1.6rem', md: 'clamp(2.1rem, 3.6vw, 3.7rem)' }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <ManifestoWord progress={progress} range={[i / words.length, (i + 1) / words.length]} accent={MANIFESTO_ACCENT.has(w)}>{w}</ManifestoWord>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Text>
  );
}

function Stat({ value, label }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <Box ref={ref}>
      <Text fontFamily={F.display} fontWeight={700} fontSize={{ base: '2rem', md: '3rem' }} lineHeight={1.1} dir="ltr" textAlign="right">
        <NumberFlow value={seen ? value : 0} suffix="+" locales="en-US" spinTiming={{ duration: 1800, easing: 'cubic-bezier(.22,1,.36,1)' }} />
      </Text>
      <Text mt={1} fontSize="sm" color={C.ash}>{label}</Text>
    </Box>
  );
}

function Portrait() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);
  // the trigger lives on the figure: a clipped element reads as "not visible" to IntersectionObserver
  const seen = useInView(ref, { once: true, amount: 0.3 });
  return (
    <Box as="figure" ref={ref} m={0} w="100%" maxW={{ md: '520px' }} justifySelf={{ md: 'start' }}>
      <MBox position="relative" overflow="hidden" rounded="2px" aspectRatio="4 / 5" bg={C.brand}
        initial={{ clipPath: 'inset(50% 0% 50% 0%)' }}
        animate={seen ? { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: EASE } } : undefined}>
        <MImg src={portrait} alt="زين العابدين يلتقط صورة بكاميرا هاتفه" loading="lazy" position="absolute" inset={0} w="100%" h="100%"
          objectFit="cover" objectPosition="50% 30%" style={{ y, scale: 1.16 }} />
        <Corners inset="16px" size="18px" color="rgba(255,255,255,.85)" />
      </MBox>
      <Flex as="figcaption" mt={3} justify="space-between" fontFamily={F.mono} fontSize="0.62rem" letterSpacing="0.2em" color={C.ash} dir="ltr">
        <Text>ZAIN ALABDIN</Text><Text>BEHIND THE LENS</Text>
      </Flex>
    </Box>
  );
}

function About() {
  const go = useGo();
  return (
    <Box as="section" id="about" aria-labelledby="about-title" bg={C.paper} color={C.ink} pt={{ base: 4, md: 8 }} pb={{ base: 20, md: 32 }}>
      <Container {...shell}>
        <Eyebrow index="04" light>عن زين</Eyebrow>
        <VisuallyHidden as="h2" id="about-title">عن زين العابدين</VisuallyHidden>
        <Manifesto />
        <Grid templateColumns={{ base: '1fr', md: '0.9fr 1.1fr' }} gap={{ base: 10, md: 20 }} mt={{ base: 14, md: 24 }} alignItems="center">
          <Portrait />
          <Box>
            <Text fontFamily={F.display} fontWeight={700} fontSize={{ base: '1.6rem', md: '2.2rem' }} lineHeight={1.35}>زين العابدين، خلف العدسة.</Text>
            <Text mt={4} color={C.ash} fontSize={{ base: 'md', md: 'lg' }} lineHeight={1.95} maxW="34rem">
              مصوّر وصانع أفلام أعمل مع الجهات الحكومية والعلامات التجارية والأفراد في تصوير الأطعمة والمنتجات والعقارات، وتغطية الفعاليات، وصناعة الأفلام والريلز الإعلانية. أبدأ كل مشروع بسؤال واحد: ما القصة؟ ومنه أختار الضوء والتكوين والإيقاع.
            </Text>
            <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap={4} mt={10} pt={6} borderTop="1px solid" borderColor={C.lineL}>
              <Stat value={9} label="سنوات خبرة" />
              <Stat value={750} label="عميل" />
              <Stat value={2300} label="مشروع منجز" />
            </Grid>
            <Flex gap={3} mt={10} wrap="wrap">
              <Button as="a" href="#contact" onClick={e => go(e, 'contact')} h="52px" px={7} rounded="full" bg={C.ink} color={C.paper} fontWeight={600} _hover={{ bg: '#000' }}>
                لنعمل معاً
              </Button>
              <Button as={RouterLink} to="/works" h="52px" px={6} rounded="full" variant="outline" borderColor={C.lineL} color={C.ink} fontWeight={500} _hover={{ bg: 'blackAlpha.50' }}>
                كل الأعمال
              </Button>
            </Flex>
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}

/* ───────────────────────── Contact: the shutter button ───────────────────────── */
function ShutterButton() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const [fine] = useMediaQuery('(hover: hover) and (pointer: fine)', { ssr: false });
  const inView = useInView(ref);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 170, damping: 15, mass: 0.4 });
  const y = useSpring(my, { stiffness: 170, damping: 15, mass: 0.4 });
  const spin = useMotionValue(0);
  const speed = useRef(1);
  const [hover, setHover] = useState(false);
  const [flash, setFlash] = useState(0);
  useAnimationFrame((_, delta) => {
    if (reduced || !inView) return;
    speed.current += ((hover ? 6 : 1) - speed.current) * 0.05;
    spin.set(spin.get() + delta * 0.012 * speed.current);
  });
  const reset = () => { mx.set(0); my.set(0); setHover(false); };
  return (
    <>
      <Box ref={ref} as="a" href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="احجز تصويرك عبر واتساب، يفتح في نافذة جديدة"
        data-cursor="hide" position="relative" display="grid" placeItems="center" rounded="full" boxSize={{ base: '250px', md: '340px' }}
        onPointerEnter={() => setHover(true)} onPointerLeave={reset} onClick={() => !reduced && setFlash(f => f + 1)}
        onPointerMove={e => {
          if (!fine) return;
          const r = ref.current.getBoundingClientRect();
          mx.set((e.clientX - r.left - r.width / 2) * 0.22);
          my.set((e.clientY - r.top - r.height / 2) * 0.22);
        }}>
        <MBox position="absolute" inset={0} style={{ x, y }} opacity={0.92}>
          <LensMark color={C.bone} spin={spin} showPupil={false} intro={false} />
        </MBox>
        <MBox position="relative" boxSize="38%" rounded="full" bg={C.safe} color={C.night} display="grid" placeItems="center" textAlign="center"
          animation={`${pulse} 2.4s ease-out infinite`} sx={calm} style={{ x, y }}
          animate={{ scale: hover ? 1.08 : 1 }} whileTap={{ scale: 0.9 }}>
          <Box>
            <Text fontFamily={F.display} fontWeight={800} fontSize={{ base: 'lg', md: '2xl' }} lineHeight={1.1}>احجز</Text>
            <Text fontSize={{ base: '0.7rem', md: 'xs' }} fontWeight={600} mt={0.5}>عبر واتساب</Text>
          </Box>
        </MBox>
      </Box>
      <AnimatePresence>
        {flash > 0 && (
          <motion.div key={flash} aria-hidden initial={{ opacity: 0.9 }} animate={{ opacity: 0, transition: { duration: 0.7, ease: 'easeOut' } }}
            style={{ position: 'fixed', inset: 0, background: '#fff', zIndex: 70, pointerEvents: 'none' }} />
        )}
      </AnimatePresence>
    </>
  );
}

function ContactRow({ label, children, href }) {
  const body = (
    <>
      <Text fontSize="xs" color={C.smoke} mb={1.5}>{label}</Text>
      <Box fontSize={{ base: 'md', md: 'lg' }} fontWeight={500}>{children}</Box>
    </>
  );
  const common = { display: 'block', py: 5, borderBottom: '1px solid', borderColor: C.lineD };
  return href
    ? <Link href={href} isExternal {...common} _hover={{ color: C.safe, textDecoration: 'none' }}>{body}</Link>
    : <Box {...common}>{body}</Box>;
}

function Contact() {
  return (
    <Box as="section" id="contact" aria-labelledby="contact-title" position="relative" bg={C.night} color={C.bone} py={{ base: 20, md: 32 }} overflow="hidden" sx={grain}>
      <Container {...shell} position="relative" zIndex={1}>
        <Eyebrow index="05">تواصل</Eyebrow>
        <Grid templateColumns={{ base: '1fr', lg: '1.25fr 1fr' }} gap={{ base: 14, lg: 10 }} alignItems="center">
          <Box>
            <FocusText id="contact-title" fontWeight={800} lineHeight={1.12} fontSize={{ base: 'clamp(2.5rem, 12vw, 3.6rem)', md: 'clamp(3.4rem, 6vw, 6.6rem)' }}>
              عندك قصة؟ خلّنا نصوّرها.
            </FocusText>
            <Text mt={6} maxW="32rem" color={C.smoke} fontSize={{ base: 'md', md: 'lg' }} lineHeight={1.9}>
              أرسل لي فكرة المشروع والموعد المناسب لك، وأرجع لك بخطة التصوير وكل التفاصيل.
            </Text>
            <Grid templateColumns={{ base: '1fr', sm: '1fr 1fr' }} columnGap={8} mt={10} borderTop="1px solid" borderColor={C.lineD} maxW="38rem">
              <ContactRow label="واتساب وجوال" href={WHATSAPP}>
                <Box as="span" dir="ltr" display="inline-block" sx={{ fontVariantNumeric: 'tabular-nums' }}>+966 55 404 3696</Box>
              </ContactRow>
              <ContactRow label="نطاق العمل">المملكة العربية السعودية</ContactRow>
            </Grid>
            <Accordion allowToggle maxW="38rem">
              <AccordionItem border="none" borderBottom="1px solid" borderColor={C.lineD}>
                <AccordionButton px={0} py={5} gap={3} color={C.smoke} _hover={{ bg: 'transparent', color: C.bone }}>
                  <Glyph name="bank" boxSize={4} />
                  <Text flex={1} textAlign="start" fontSize="sm">بيانات التحويل البنكي</Text>
                  <AccordionIcon />
                </AccordionButton>
                <AccordionPanel px={0} pt={0} pb={5}>
                  <Text fontSize="sm" color={C.smoke}>بنك الرياض · زين العابدين</Text>
                  <Text mt={1} dir="ltr" textAlign="right" userSelect="all" fontWeight={500} letterSpacing="0.04em" fontSize={{ base: 'sm', md: 'md' }} sx={{ fontVariantNumeric: 'tabular-nums' }}>SA24 2000 0000 9999 8888 7777</Text>
                </AccordionPanel>
              </AccordionItem>
            </Accordion>
          </Box>
          <Flex justify="center" py={{ base: 4, lg: 0 }}>
            <ShutterButton />
          </Flex>
        </Grid>
      </Container>
    </Box>
  );
}

/* ───────────────────────── Page ───────────────────────── */
export default function Home_Astra() {
  const [view, setView] = useState(null);
  return (
    <AstraPage page="home">
      <Box as="main">
        <Hero />
        <Work onOpen={setView} />
        <Clients />
        <Box bg={C.paper}>
          <Services />
          <About />
        </Box>
        <Contact />
      </Box>
      <Lightbox view={view} onClose={() => setView(null)} />
    </AstraPage>
  );
}
