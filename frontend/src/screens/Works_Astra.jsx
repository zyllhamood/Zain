import { useMemo, useState } from 'react';
import { Box, Button, Container, Flex, Grid, Text, useBreakpointValue } from '@chakra-ui/react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import { C, EASE, F, MBox, WHATSAPP, shell } from '../astra/tokens';
import { AstraPage, Eyebrow, FocusText, FormatBadge, Glyph, Lightbox, WorkMedia } from '../astra/kit';
import { CAT, CATS, WORKS } from '../astra/works';

const TYPES = [['all', 'الكل'], ['photo', 'صور'], ['reel', 'ريلز'], ['film', 'أفلام']];

/* Greedy masonry: each work goes to the shortest column, so filtering can re-flow
   the grid without CSS columns re-ordering items top-to-bottom. */
function masonry(list, cols) {
  const heights = Array(cols).fill(0);
  const columns = Array.from({ length: cols }, () => []);
  list.forEach((work, index) => {
    const c = heights.indexOf(Math.min(...heights));
    columns[c].push({ work, index });
    heights[c] += 1 / work.ratio + 0.2;
  });
  return columns;
}

function Chip({ on, count, children, ...rest }) {
  return (
    <Button h="40px" px={4} rounded="full" flex="none" fontWeight={500} fontSize="sm" gap={2} aria-pressed={on}
      bg={on ? C.bone : 'transparent'} color={on ? C.night : C.bone} border="1px solid" borderColor={on ? C.bone : C.lineD}
      _hover={{ bg: on ? C.bone : 'whiteAlpha.100' }} _active={{ transform: 'scale(.97)' }} _disabled={{ opacity: 0.3, cursor: 'not-allowed' }} {...rest}>
      {children}
      {count !== undefined && <Box as="span" fontFamily={F.mono} fontSize="0.68rem" opacity={0.6} dir="ltr">{count}</Box>}
    </Button>
  );
}

function Segmented({ value, onChange }) {
  return (
    <Flex role="group" aria-label="نوع العمل" p={1} rounded="full" border="1px solid" borderColor={C.lineD} flex="none">
      {TYPES.map(([v, label]) => {
        const on = value === v;
        return (
          <Box key={v} as="button" type="button" onClick={() => onChange(v)} aria-pressed={on} position="relative" px={{ base: 3, md: 4 }} h="32px" rounded="full"
            fontSize="sm" fontWeight={500} color={on ? C.night : C.bone} transition="color .25s">
            {on && <motion.span layoutId="type-pill" style={{ position: 'absolute', inset: 0, borderRadius: 999, background: C.bone }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <Box as="span" position="relative">{label}</Box>
          </Box>
        );
      })}
    </Flex>
  );
}

function WorkCard({ work, order, onOpen }) {
  const [hover, setHover] = useState(false);
  const isVideo = work.kind === 'video';
  return (
    <MBox role="group" data-cursor={isVideo ? 'play' : 'view'} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE, delay: Math.min(order, 8) * 0.05 } }}
      viewport={{ once: true, amount: 0.12 }}>
      <Box as="button" type="button" onClick={onOpen} display="block" w="100%" position="relative" overflow="hidden" rounded="2px" bg={work.color}
        aspectRatio={`${work.w} / ${work.h}`} aria-label={`${isVideo ? 'معاينة' : 'عرض'} ${work.title}`}>
        <Box position="absolute" inset={0} transition="transform .9s cubic-bezier(.22,1,.36,1)" _groupHover={{ transform: 'scale(1.04)' }}>
          <WorkMedia work={work} playing={hover && isVideo} />
        </Box>
        <Box position="absolute" inset={0} bgGradient="linear(to-t, rgba(13,12,12,.5), transparent 45%)" opacity={0} transition="opacity .4s" _groupHover={{ opacity: 1 }} />
        {(isVideo || work.iphone) && <FormatBadge work={work} position="absolute" top={2.5} right={2.5} />}
        {isVideo && (
          <Flex position="absolute" inset={0} align="center" justify="center" pointerEvents="none">
            <Flex boxSize={{ base: '44px', md: '54px' }} rounded="full" align="center" justify="center" bg="rgba(238,234,227,.14)" backdropFilter="blur(8px)"
              border="1px solid rgba(238,234,227,.35)" transition="opacity .4s" opacity={hover ? 0 : 1}>
              <Glyph name="play" boxSize={4} />
            </Flex>
          </Flex>
        )}
      </Box>
      <Flex mt={2.5} justify="space-between" align="baseline" gap={3}>
        <Text fontFamily={F.display} fontWeight={600} fontSize={{ base: 'sm', md: 'md' }} noOfLines={1} transition="color .3s" _groupHover={{ color: '#fff' }}>{work.title}</Text>
        <Text fontSize="xs" color={C.smoke} flex="none" maxW="48%" noOfLines={1}>{work.client || CAT[work.cat].label}</Text>
      </Flex>
    </MBox>
  );
}

export default function Works_Astra() {
  const [params, setParams] = useSearchParams();
  const cat = CAT[params.get('cat')] ? params.get('cat') : 'all';
  /* 'video' (reels + films together) only arrives from the old /all-videos link */
  const type = [...TYPES.map(([v]) => v), 'video'].includes(params.get('type')) ? params.get('type') : 'all';
  const iphone = params.get('iphone') === '1';
  const isType = w => type === 'all' || w.format === type || (type === 'video' && w.kind === 'video');
  const set = patch => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v && v !== 'all' ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const matchesRest = w => isType(w) && (!iphone || w.iphone);
  const list = useMemo(() => WORKS.filter(w => (cat === 'all' || w.cat === cat) && matchesRest(w)), [cat, type, iphone]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = useMemo(() => Object.fromEntries([['all', WORKS.filter(matchesRest).length], ...CATS.map(c => [c.id, WORKS.filter(w => w.cat === c.id && matchesRest(w)).length])]), [type, iphone]); // eslint-disable-line react-hooks/exhaustive-deps
  const cols = useBreakpointValue({ base: 2, md: 3, xl: 4 }, { ssr: false }) ?? 2;
  const columns = useMemo(() => masonry(list, cols), [list, cols]);
  const [view, setView] = useState(null);
  const filterKey = `${cat}-${type}-${iphone}-${cols}`;

  return (
    <AstraPage page="works">
      <Box as="main" pt={{ base: '118px', md: '160px' }} pb={{ base: 16, md: 24 }}>
        <Container {...shell}>
          <Grid templateColumns={{ base: '1fr', lg: '1.2fr 1fr' }} gap={{ base: 4, lg: 12 }} alignItems="end">
            <Box>
              <Eyebrow index="00">الأرشيف</Eyebrow>
              <FocusText as="h1" fontSize={{ base: '2.8rem', md: 'clamp(3.4rem, 6vw, 6.4rem)' }} fontWeight={800}>كل الأعمال</FocusText>
            </Box>
            <Text color={C.smoke} fontSize={{ base: 'md', md: 'lg' }} lineHeight={1.9} maxW="34rem">
              {WORKS.length} عملاً اخترتها من أكثر من ثلاثمئة صورة وفيديو، ومقسّمة حسب المجال. اختر قسماً، أو اعرض الصور أو الريلز أو الأفلام فقط.
            </Text>
          </Grid>

          <Box position={{ base: 'relative', md: 'sticky' }} top={{ md: '92px' }} zIndex={20} mt={{ base: 8, md: 12 }} py={3}
            bg="rgba(13,12,12,.86)" backdropFilter="blur(14px)" borderBottom="1px solid" borderColor={C.lineD}>
            <Flex direction={{ base: 'column', xl: 'row' }} gap={3} justify="space-between" align={{ xl: 'center' }}>
              <Flex as="nav" aria-label="أقسام الأعمال" gap={2} overflowX="auto" mx={{ base: -5, md: 0 }} px={{ base: 5, md: 0 }} py={0.5}
                sx={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
                {[{ id: 'all', label: 'الكل' }, ...CATS].map(c => (
                  <Chip key={c.id} on={cat === c.id} count={counts[c.id]} isDisabled={!counts[c.id] && cat !== c.id} onClick={() => set({ cat: c.id })}>{c.label}</Chip>
                ))}
              </Flex>
              <Flex gap={2} align="center" justify={{ base: 'space-between', xl: 'flex-end' }}>
                <Segmented value={type} onChange={v => set({ type: v })} />
                <Chip on={iphone} onClick={() => set({ iphone: iphone ? '' : '1' })}>
                  <Glyph name="phone" boxSize={4} /> بالجوال
                </Chip>
              </Flex>
            </Flex>
          </Box>

          <Flex justify="space-between" align="baseline" gap={6} mt={{ base: 6, md: 8 }} mb={{ base: 6, md: 8 }} minH="1.8em">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={cat} initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <Text color={C.smoke} fontSize={{ base: 'sm', md: 'md' }}>{cat === 'all' ? 'كل المجالات في مكان واحد. مرّر على الفيديو لتشوف لقطاته.' : CAT[cat].line}</Text>
              </motion.div>
            </AnimatePresence>
            <Text flex="none" fontSize="sm" color={C.bone} dir="ltr">
              <NumberFlow value={list.length} locales="en-US" /> <Box as="span" color={C.smoke} dir="rtl">عمل</Box>
            </Text>
          </Flex>

          {list.length === 0 ? (
            <Flex direction="column" align="center" gap={4} py={24} textAlign="center">
              <Text fontFamily={F.display} fontSize="xl">ما فيه أعمال بهذا الاختيار.</Text>
              <Button onClick={() => setParams({}, { replace: true })} rounded="full" bg={C.bone} color={C.night} _hover={{ bg: '#fff' }}>اعرض كل الأعمال</Button>
            </Flex>
          ) : (
            <Flex key={filterKey} gap={{ base: 3, md: 5 }} align="flex-start">
              {columns.map((col, ci) => (
                <Flex key={ci} direction="column" gap={{ base: 6, md: 8 }} flex={1} minW={0}>
                  {col.map(({ work, index }) => (
                    <WorkCard key={work.slug} work={work} order={index} onOpen={() => setView({ items: list, index })} />
                  ))}
                </Flex>
              ))}
            </Flex>
          )}
        </Container>
      </Box>

      <Box as="section" aria-labelledby="works-cta" borderTop="1px solid" borderColor={C.lineD} py={{ base: 16, md: 24 }}>
        <Container {...shell}>
          <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ base: 'start', md: 'center' }} gap={8}>
            <FocusText id="works-cta" fontSize={{ base: '2.1rem', md: 'clamp(2.6rem, 4.4vw, 4.6rem)' }} maxW="48rem">عجبك اللي شفته؟ خلّنا نصوّر مشروعك.</FocusText>
            <Button as="a" href={WHATSAPP} target="_blank" rel="noopener noreferrer" h="56px" px={8} rounded="full" bg={C.safe} color={C.night} fontWeight={700} gap={3} flex="none"
              _hover={{ bg: '#F0634E' }}>
              <Glyph name="chat" boxSize={5} /> احجز عبر واتساب
            </Button>
          </Flex>
        </Container>
      </Box>

      <Lightbox view={view} onClose={() => setView(null)} />
    </AstraPage>
  );
}
