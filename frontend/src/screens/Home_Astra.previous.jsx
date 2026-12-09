import { useEffect, useRef, useState } from 'react';
import {
  Accordion, AccordionButton, AccordionIcon, AccordionItem, AccordionPanel,
  Box, Button, Container, Flex, Grid, Heading, Icon, IconButton, Image, Link,
  Menu, MenuButton, MenuItem, MenuList, Modal, ModalBody, ModalCloseButton,
  ModalContent, ModalHeader, ModalOverlay, Text, usePrefersReducedMotion,
} from '@chakra-ui/react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import gsap from 'gsap';
import '@fontsource-variable/cairo';
import logo from '../images/logo.png';
import portrait from '../images/me.png';
import desert from '../images/astra/desert.jpg';
import coffee from '../images/astra/coffee.jpg';
import pie from '../images/astra/pie.jpg';
import oud from '../images/astra/oud.jpg';
import riyadh from '../images/astra/riyadh.jpg';
import biban from '../images/astra/biban.jpg';

const paper = '#F7F5F0';
const ink = '#211F1C';
const muted = '#68625B';
const copper = '#A94B2C';
const apricot = '#EFAB80';
const rule = '#D9D4CA';
const mono = '"Courier New", monospace';
const arabic = '"Cairo Variable", Cairo, Tahoma, sans-serif';
const shell = { maxW: '1440px', px: { base: 5, sm: 8, md: 10, lg: 16, xl: 20 } };
const nav = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'services', label: 'الأعمال' },
  { id: 'about', label: 'عن المصوّر' },
];
const projects = [
  { id: 'pie', title: 'تفاصيل المائدة', kind: 'photo', genre: 'تصوير أطعمة', src: pie, alt: 'فطيرة توت مصوّرة من الأعلى فوق سطح داكن منثور بالدقيق' },
  { id: 'riyadh', title: 'من قلب الرياض', kind: 'film', genre: 'فيلم قصير', src: riyadh, alt: 'مجسّم ذهبي ونخيل أمام برج المملكة', video: 'https://drive.google.com/file/d/1qZprNss5a7nOonECUo1SmUtA845f4ie_/view' },
  { id: 'coffee', title: 'طقوس القهوة', kind: 'photo', genre: 'تصوير تجاري', src: coffee, alt: 'باريستا يمزج القهوة والحليب أمام مئزره الداكن' },
  { id: 'desert', title: 'قفزة على الرمال', kind: 'photo', genre: 'تصوير حركي', src: desert, alt: 'شخص يقفز فوق سيارة على الكثبان مع غروب الشمس' },
  { id: 'oud', title: 'أثر العود', kind: 'photo', genre: 'تصوير منتجات', src: oud, alt: 'تشكيلة عطور وخشب عود موزّعة على خلفية فاتحة' },
  { id: 'biban', title: 'مشاهد من بيبان', kind: 'film', genre: 'تغطية فعالية', src: biban, alt: 'واجهة ملتقى بيبان وزوّاره عند المدخل', video: 'https://drive.google.com/file/d/1lDYu5SXcr651eHhFxAwzbWdRDthoyEcD/view' },
];
const frames = ['desert', 'coffee', 'oud'].map(id => projects.find(project => project.id === id));
const filters = [{ id: 'all', label: 'الكل' }, { id: 'photo', label: 'فوتوغرافيا' }, { id: 'film', label: 'أفلام' }];
const whatsapp = 'https://wa.me/966554043696';
const pad = number => String(number).padStart(2, '0');

function Glyph({ name, ...props }) {
  const paths = {
    grid: <path d="M3.5 3.5h6.7v6.7H3.5zM13.8 3.5h6.7v6.7h-6.7zM3.5 13.8h6.7v6.7H3.5zM13.8 13.8h6.7v6.7h-6.7z" />,
    camera: <><path d="M4 6.5h3.6l1.5-2h5.8l1.5 2H20a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V8A1.5 1.5 0 0 1 4 6.5Z" /><circle cx="12" cy="12.8" r="3.5" /></>,
    film: <><rect x="3" y="4" width="18" height="16" rx="1.5" /><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4" /></>,
    chat: <path d="M20.5 11.6a8.5 8.5 0 0 1-12.1 7.8L3 21l1.5-5.2a8.5 8.5 0 1 1 16-4.2ZM8.6 9.6h6.8M8.6 13h4.8" />,
    menu: <path d="M3.5 7h17m-17 5h17m-17 5h17" />,
    prev: <path d="m9 5 7 7-7 7" />,
    next: <path d="m15 5-7 7 7 7" />,
    play: <path d="m8 4.5 11 7.5-11 7.5Z" />,
    bank: <path d="m2.5 9 9.5-6 9.5 6H2.5Zm2 11h15M7 12v5m5-5v5m5-5v5" />,
    expand: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />,
  };
  return <Icon viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>{paths[name]}</Icon>;
}

function Header({ frame }) {
  const mark = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (reduced) return;
    const tween = gsap.fromTo(mark.current, { rotation: -26, scale: 0.88 }, { rotation: 0, scale: 1, duration: 0.58, ease: 'power3.out' });
    return () => tween.revert();
  }, [frame, reduced]);
  useEffect(() => {
    const sections = [...nav.map(item => item.id), 'contact'].map(id => document.getElementById(id));
    const observer = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (current) setActive(current.target.id);
    }, { rootMargin: '-13% 0px -56% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return (
    <Box as="header" bg={paper} position="sticky" top="0" zIndex={5} borderBottom="1px solid" borderColor={rule}>
      <Container {...shell}>
        <Flex h={{ base: '66px', md: '80px' }} align="center" justify="space-between" gap={{ base: 1, md: 3 }}>
          <Link href="#home" aria-label="زين العابدين، الرئيسية" display="inline-flex" alignItems="center" gap={{ base: 1.5, md: 2.5 }} whiteSpace="nowrap" color={ink} _hover={{ textDecoration: 'none' }}>
            <Image ref={mark} src={logo} alt="" boxSize={{ base: '31px', md: '42px' }} />
            <Box>
              <Text fontWeight="850" fontSize={{ base: 'clamp(1rem, 4.4vw, 1.125rem)', md: 'xl' }} lineHeight="1.35">زين العابدين</Text>
              <Text dir="ltr" fontFamily={mono} fontSize="0.75rem" letterSpacing="0.105em" color={muted}>ZAIN ALABDIN</Text>
            </Box>
          </Link>
          <Flex as="nav" aria-label="أقسام الصفحة" display={{ base: 'none', md: 'flex' }} gap={{ md: 8, lg: 10 }} align="center">
            {nav.map(item => (
              <Link key={item.id} href={'#' + item.id} aria-current={active === item.id ? 'location' : undefined}
                color={active === item.id ? ink : muted} fontWeight={active === item.id ? 800 : 600} position="relative" py={2}
                _after={{ content: '""', position: 'absolute', bottom: 0, insetInlineStart: 0, w: active === item.id ? '17px' : 0, h: '2px', bg: copper }}
                _hover={{ color: copper, textDecoration: 'none' }}>{item.label}</Link>
            ))}
          </Flex>
          <Flex align="center" gap={{ base: 0.5, md: 1.5 }}>
            <Button as="a" href="#contact" bg={ink} color={paper} rounded="full" h={{ base: '39px', md: '42px' }} px={{ base: 3, sm: 4, md: 5 }} gap={2} fontSize="sm" _hover={{ bg: '#48372F' }}>
              تواصل معي <Glyph name="chat" boxSize="17px" sx={{ '@media (max-width: 360px)': { display: 'none' } }} />
            </Button>
            <Box display={{ md: 'none' }}>
              <Menu isLazy>
                <MenuButton as={IconButton} aria-label="قائمة التنقل" icon={<Glyph name="menu" boxSize={5} />} variant="ghost" color={ink} />
                <MenuList bg={paper} borderColor={rule} dir="rtl" fontFamily={arabic}>
                  {nav.map(item => <MenuItem key={item.id} as="a" href={'#' + item.id} bg={paper} _focus={{ bg: '#E8E3D9' }}>{item.label}</MenuItem>)}
                </MenuList>
              </Menu>
            </Box>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}

function FrameCorners() {
  return (
    <Box position="absolute" inset={{ base: '12px', md: '19px' }} pointerEvents="none" aria-hidden>
      {[['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].map(([y, x]) => (
        <Box key={y + x} position="absolute" {...{ [y]: 0, [x]: 0 }} w="13px" h="13px"
          borderColor="whiteAlpha.400" borderTopWidth={y === 'top' ? '1px' : 0} borderBottomWidth={y === 'bottom' ? '1px' : 0}
          borderLeftWidth={x === 'left' ? '1px' : 0} borderRightWidth={x === 'right' ? '1px' : 0} />
      ))}
    </Box>
  );
}

function PhotoDeck({ frame, onSelect }) {
  const reduced = usePrefersReducedMotion();
  const [viewport, carousel] = useEmblaCarousel({ direction: 'rtl', loop: true, duration: reduced ? 0 : 22 });
  useEffect(() => {
    if (!carousel) return;
    const sync = () => onSelect(carousel.selectedScrollSnap());
    sync();
    carousel.on('select', sync).on('reInit', sync);
    return () => { carousel.off('select', sync).off('reInit', sync); };
  }, [carousel, onSelect]);
  const advance = next => next ? carousel?.scrollNext(reduced) : carousel?.scrollPrev(reduced);
  const frameButton = { bg: 'transparent', color: paper, border: '1px solid', borderColor: 'whiteAlpha.400', rounded: 'full', boxSize: '40px', _hover: { bg: 'whiteAlpha.200' } };
  return (
    <Flex position="relative" direction="column" w="full" align="center" justify="center" gap={{ base: 6, lg: 7 }} role="region" aria-label="لقطات من الأرشيف">
      <Box position="relative" w={{ base: 'min(77%, 310px)', md: 'min(78%, 335px)', lg: 'min(75%, 385px)' }} mt={{ base: 2, md: 3 }}>
        <Box aria-hidden position="absolute" inset="3% -3% 1% 3%" transform="translate(5%, 0%) rotate(8deg)" bg="#CCC4B5" p="7px" pb="24px" boxShadow="0 12px 24px #0005">
          <Image src={frames[(frame + 1) % frames.length].src} alt="" boxSize="full" objectFit="cover" filter="saturate(.56) brightness(.78)" />
        </Box>
        <Box bg="#F4F0E6" color={ink} p={{ base: '7px', lg: '9px' }} pb={0} position="relative" transform="rotate(-5deg)" boxShadow="0 13px 34px #0007">
          <Box ref={viewport} overflow="hidden" tabIndex={0} aria-label="تصفّح الصور بمفاتيح الأسهم" onKeyDown={event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            advance(event.key === 'ArrowLeft');
          }}>
            <Flex touchAction="pan-y pinch-zoom" dir="rtl">
              {frames.map((item, index) => (
                <Box key={item.id} flex="0 0 100%" minW={0} aria-hidden={index !== frame}>
                  <Image display="block" src={item.src} alt={item.alt} draggable={false} w="full" aspectRatio="1.065" objectFit="cover" fetchPriority={index === 0 ? 'high' : 'auto'} />
                </Box>
              ))}
            </Flex>
          </Box>
          <Flex align="center" justify="space-between" minH={{ base: 9, md: 10 }} px={1.5} gap={2} aria-live="polite" aria-atomic="true">
            <Text fontSize="sm" fontWeight="750">{frames[frame].title}</Text>
            <Text fontSize="xs" fontFamily={mono} dir="ltr" color="#5E574C">ZAIN / {pad(frame + 1)}</Text>
          </Flex>
        </Box>
      </Box>
      <Flex dir="ltr" align="center" gap={3} mt={1}>
        <IconButton {...frameButton} aria-label="اللقطة التالية" onClick={() => advance(true)} icon={<Glyph name="next" boxSize={4} />} />
        <Flex align="center" gap={1.5} aria-hidden>
          {frames.map((item, index) => <Box key={item.id} h="3px" rounded="full" w={frame === index ? '21px' : '7px'} bg={frame === index ? apricot : '#777167'} />)}
        </Flex>
        <IconButton {...frameButton} aria-label="اللقطة السابقة" onClick={() => advance(false)} icon={<Glyph name="prev" boxSize={4} />} />
      </Flex>
    </Flex>
  );
}

function Hero({ frame, onSelect }) {
  return (
    <Box id="home" as="section" aria-labelledby="astra-title" position="relative" isolation="isolate" color={paper} bg="#22231F"
      bgImage="radial-gradient(ellipse at 20% 58%, #51483C 0%, #34332B 30%, #22231F 62%, #1F211D 100%)" overflow="hidden">
      <Box position="absolute" inset="0 42% 0 0" aria-hidden pointerEvents="none" opacity={0.33}
        bgImage="linear-gradient(#E7DFCD15 1px, transparent 1px), linear-gradient(90deg, #E7DFCD15 1px, transparent 1px)" bgSize="57px 57px"
        sx={{ maskImage: 'linear-gradient(90deg, transparent, black 18%, black 62%, transparent)' }} />
      <FrameCorners />
      <Container {...shell}>
        <Grid templateColumns={{ base: '1fr', md: '1fr 1.04fr' }} alignItems="center" gap={{ base: 8, md: 5, lg: 9 }}
          py={{ base: 9, sm: 10, md: 9, lg: 10 }} minH={{ md: '460px', lg: '500px' }}>
          <Box px={{ base: 2, md: 2, lg: 5 }} pt={{ base: 1, md: 0 }}>
            <Flex align="center" gap={3} color="#E5B293" fontSize={{ base: 'sm', lg: 'md' }} fontWeight="650">
              <Box w="30px" h="2px" bg={apricot} /> التصوير الفوتوغرافي والأفلام
            </Flex>
            <Heading as="h1" id="astra-title" fontSize={{ base: 'clamp(2.65rem, 14vw, 3.6rem)', sm: '4.3rem', md: '4.7rem', lg: '5.65rem', xl: '6.2rem' }}
              fontFamily="inherit" fontWeight="850" lineHeight="1.22" mt={{ base: 2, md: 3 }}>
              لكل لقطة<Box as="span" display="block" color={apricot}>حكاية.</Box>
            </Heading>
            <Text color="#D6D2C9" fontSize={{ base: 'md', lg: 'lg' }} maxW="28em" lineHeight="1.9" mt={{ base: 3, lg: 4 }}>
              أنا زين العابدين، مصوّر وصانع أفلام. أبحث عن الضوء والتفاصيل التي تجعل لكل مشهد قصته الخاصة.
            </Text>
            <Flex align="center" gap={{ base: 3, sm: 5, lg: 7 }} mt={{ base: 5, lg: 6 }}>
              <Button as="a" href="#services" bg={paper} color={ink} rounded="full" px={{ base: 4, sm: 6 }} h="46px" gap={2.5} _hover={{ bg: '#FFE1CA' }}>
                <Glyph name="grid" boxSize={4} /> استكشف أعمالي
              </Button>
              <Link href="#about" fontSize="sm" fontWeight="650" whiteSpace="nowrap" textDecoration="underline" textUnderlineOffset="6px" textDecorationColor="#8F8D80" _hover={{ color: apricot }}>خلف العدسة</Link>
            </Flex>
          </Box>
          <PhotoDeck frame={frame} onSelect={onSelect} />
        </Grid>
      </Container>
    </Box>
  );
}

function Portfolio() {
  const [filter, setFilter] = useState('all');
  const [photo, setPhoto] = useState(null);
  const reduced = usePrefersReducedMotion();
  const visible = projects.filter(project => filter === 'all' || project.kind === filter);
  return (
    <Box as="section" id="services" aria-labelledby="astra-works" py={{ base: 10, md: 12, lg: 14 }}>
      <Container {...shell}>
        <Flex align={{ base: 'start', md: 'end' }} justify="space-between" direction={{ base: 'column', md: 'row' }} gap={4} mb={{ base: 5, md: 7 }}>
          <Box>
            <Flex align="center" gap={2.5} color={copper} fontSize="sm" fontWeight="700"><Box w="23px" h="2px" bg={copper} /> من الأرشيف</Flex>
            <Heading id="astra-works" as="h2" fontFamily="inherit" fontSize={{ base: '2.15rem', lg: '3rem' }} lineHeight="1.4" fontWeight="820">أعمال مختارة</Heading>
          </Box>
          <Flex role="group" aria-label="تصفية الأعمال" gap={1} p={1} rounded="full" border="1px solid" borderColor={rule}>
            {filters.map(item => (
              <Button key={item.id} onClick={() => setFilter(item.id)} aria-pressed={filter === item.id} rounded="full"
                px={{ base: 4, md: 5 }} h="36px" fontSize="sm" color={filter === item.id ? paper : muted}
                bg={filter === item.id ? ink : 'transparent'} _hover={{ bg: filter === item.id ? ink : '#E9E4DB' }}>
                {item.label}
              </Button>
            ))}
          </Flex>
        </Flex>
        <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }}
          columnGap={{ base: 4, lg: 6 }} rowGap={{ base: 6, lg: 9 }}>
          {visible.map(item => {
            const isFilm = item.kind === 'film';
            const action = isFilm ? { as: 'a', href: item.video, target: '_blank', rel: 'noopener noreferrer' } : { as: 'button', type: 'button', onClick: () => setPhoto(item) };
            return (
              <Box key={item.id} {...action} display="block" w="full" textAlign="start" data-group="" color={ink}
                aria-label={(isFilm ? 'مشاهدة فيلم ' : 'تكبير صورة ') + item.title + (isFilm ? ' في نافذة جديدة' : '')}>
                <Box position="relative" overflow="hidden" rounded="3px" bg="#DFDBD3">
                  <Image src={item.src} alt={item.alt} w="full" aspectRatio="1.52" objectFit="cover" loading="lazy" decoding="async"
                    objectPosition={item.id === 'desert' ? '50% 42%' : 'center'} transition={reduced ? 'none' : 'transform 400ms ease-out'} _groupHover={{ transform: reduced ? undefined : 'scale(1.035)' }} />
                  <Flex position="absolute" bottom={3} left={3} align="center" justify="center" bg="#1C1B18C9" color="white"
                    boxSize={isFilm ? '40px' : '32px'} rounded="full" border="1px solid #FFFFFF55">
                    <Glyph name={isFilm ? 'play' : 'expand'} boxSize={isFilm ? 4 : 3.5} />
                  </Flex>
                </Box>
                <Flex mt={3} align="center" gap={2} fontSize="sm" color={muted}><Glyph name={isFilm ? 'film' : 'camera'} boxSize={4} color={copper} />{item.genre}</Flex>
                <Text fontSize={{ base: 'xl', lg: '2xl' }} lineHeight="1.5" fontWeight="780" _groupHover={{ color: copper }}>{item.title}</Text>
              </Box>
            );
          })}
        </Grid>
        <Flex gap={6} justify="center" pt={{ base: 7, md: 9 }}>
          {[['/all-photos', 'معرض الصور', 'camera'], ['/all-videos', 'معرض الأفلام', 'film']].map(([path, label, icon]) => (
            <Link as={RouterLink} key={path} to={path} display="inline-flex" alignItems="center" gap={2} color={ink} fontSize="sm" fontWeight="700"
              borderBottom="1px solid" borderColor={rule} pb={1.5} _hover={{ color: copper, borderColor: copper, textDecoration: 'none' }}>
              <Glyph name={icon} boxSize={4} /> {label}
            </Link>
          ))}
        </Flex>
      </Container>
      <Modal isOpen={Boolean(photo)} onClose={() => setPhoto(null)} isCentered size="4xl" motionPreset={reduced ? 'none' : 'scale'} scrollBehavior="inside">
        <ModalOverlay bg="blackAlpha.800" />
        <ModalContent dir="rtl" bg={paper} color={ink} mx={3} rounded="md" fontFamily={arabic}>
          <ModalHeader fontSize="lg" pl={14}>{photo?.title}</ModalHeader>
          <ModalCloseButton aria-label="إغلاق الصورة" left={3} right="auto" />
          <ModalBody p={{ base: 2, md: 4 }} pt={0}>
            {photo && <Image src={photo.src} alt={photo.alt} w="full" maxH="73vh" objectFit="contain" />}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

function About() {
  return (
    <Box id="about" as="section" aria-labelledby="astra-about" bg="#EAE6DD" py={{ base: 10, md: 14, lg: 16 }}>
      <Container {...shell}>
        <Grid templateColumns={{ base: '1fr', md: '1fr 1.3fr' }} alignItems="center" gap={{ base: 7, md: 9, lg: 16 }}>
          <Box as="figure" position="relative" w="full" maxW={{ md: '440px' }} justifySelf="center">
            <Image src={portrait} alt="زين العابدين خلف الكاميرا" w="full" aspectRatio={{ base: '1.45', md: '1.16' }} objectFit="cover" objectPosition="50% 36%" loading="lazy" rounded="3px" />
            <Box as="figcaption" position="absolute" left={3} bottom={3} bg="#24221EBF" color="white" px={3} py={1} fontSize="sm">زين العابدين</Box>
          </Box>
          <Box>
            <Text color={copper} fontSize="sm" fontWeight="750">عن المصوّر</Text>
            <Heading id="astra-about" as="h2" fontFamily="inherit" fontSize={{ base: '2.15rem', lg: '3rem' }} lineHeight="1.5" fontWeight="820">خلف العدسة</Heading>
            <Text color="#4D4942" fontSize={{ base: 'md', lg: 'lg' }} maxW="36em" lineHeight="1.95" mt={2}>
              أعمل مع الأفراد والعلامات التجارية في تصوير المنتجات والأطعمة والبورتريه وتغطية الفعاليات. أبدأ كل مشروع بسؤال بسيط عن قصّته، ومنه أختار الإضاءة والتكوين وإيقاع الفيلم.
            </Text>
            <Grid as="dl" templateColumns="repeat(3, minmax(0, 1fr))" gap={3} borderTop="1px solid" borderColor="#C9C4B9" mt={6} pt={5}>
              {[['9+', 'سنوات خبرة'], ['750+', 'عميل راضٍ'], ['2,300+', 'مشروع منجز']].map(([value, label]) => (
                <Flex key={label} direction="column">
                  <Text as="dt" color={muted} fontSize="sm">{label}</Text>
                  <Text as="dd" order={-1} dir="ltr" textAlign="right" fontFamily={mono} fontWeight="700" color={ink} fontSize={{ base: '1.5rem', sm: '1.85rem', lg: '2.35rem' }}>{value}</Text>
                </Flex>
              ))}
            </Grid>
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}

function Contact() {
  return (
    <Box id="contact" as="section" aria-labelledby="astra-contact" bg="#24251F" color={paper} py={{ base: 10, md: 14 }}>
      <Container {...shell}>
        <Grid templateColumns={{ base: '1fr', md: '1.2fr 1fr' }} alignItems="center" gap={{ base: 7, md: 10 }}>
          <Box>
            <Text color={apricot} fontWeight="700" fontSize="sm">للحجز والاستفسار</Text>
            <Heading id="astra-contact" as="h2" fontFamily="inherit" fontSize={{ base: '2.3rem', lg: '3.25rem' }} lineHeight="1.45" fontWeight="820">لنبدأ مشروعك.</Heading>
            <Text mt={2} color="#D2CEC3" lineHeight="1.85">شاركني فكرة التصوير والموعد اللي يناسبك عبر واتساب.</Text>
          </Box>
          <Box w="full" maxW={{ md: '390px' }} justifySelf="end">
            <Button as="a" href={whatsapp} target="_blank" rel="noopener noreferrer" bg={apricot} color={ink} rounded="full"
              px={6} h="48px" gap={3} _hover={{ bg: '#FFD0B1' }}>
              <Glyph name="chat" boxSize={5} /> تواصل عبر واتساب
            </Button>
            <Text fontSize="sm" color="#D2CEC3" dir="ltr" textAlign="right" fontFamily={mono} mt={2}>+966 55 404 3696</Text>
            <Accordion allowToggle mt={5}>
              <AccordionItem borderColor="#535448">
                <AccordionButton px={0} py={3} gap={2} _hover={{ color: apricot }}>
                  <Glyph name="bank" boxSize={4} /><Text flex={1} textAlign="start" fontSize="sm">بيانات التحويل البنكي</Text><AccordionIcon />
                </AccordionButton>
                <AccordionPanel px={0} pt={0} color="#E1DDD3" fontSize="sm" lineHeight="1.9">
                  <Text>بنك الرياض · زين العابدين</Text>
                  <Text dir="ltr" textAlign="right" fontFamily={mono} userSelect="all">SA24 2000 0000 9999 8888 7777</Text>
                </AccordionPanel>
              </AccordionItem>
            </Accordion>
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}

export default function Home_Astra() {
  const [frame, setFrame] = useState(0);
  const { hash } = useLocation();
  useEffect(() => {
    const section = document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [hash]);
  return (
    <Box dir="rtl" lang="ar" bg={paper} color={ink} fontFamily={arabic}
      sx={{ '& section[id]': { scrollMarginTop: { base: '66px', md: '80px' } }, '& :focus-visible': { outline: '3px solid #C26B42', outlineOffset: '3px' } }}>
      <Header frame={frame} />
      <Box as="main">
        <Hero frame={frame} onSelect={setFrame} />
        <Portfolio />
        <About />
        <Contact />
      </Box>
      <Box as="footer">
        <Container {...shell}>
          <Flex py={5} gap={3} wrap="wrap" align="center" justify="space-between" color={muted} fontSize="sm">
            <Flex align="center" gap={2}><Image src={logo} alt="" boxSize={5} /><Text>© {new Date().getFullYear()} زين العابدين</Text></Flex>
            <Link href="#home" _hover={{ color: copper }}>العودة للأعلى</Link>
          </Flex>
        </Container>
      </Box>
    </Box>
  );
}
