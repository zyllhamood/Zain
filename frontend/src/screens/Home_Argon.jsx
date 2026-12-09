import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Box,
    Flex,
    Grid,
    GridItem,
    SimpleGrid,
    VStack,
    HStack,
    Heading,
    Text,
    Image,
    Button,
    IconButton,
    Badge,
    Link,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalBody,
    Tooltip,
    Divider,
    Container,
    useDisclosure,
    useToast,
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon as Iconify } from '@iconify/react';
import { Link as RouterLink } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import useEmblaCarousel from 'embla-carousel-react';
import AutoScroll from 'embla-carousel-auto-scroll';
import Autoplay from 'embla-carousel-autoplay';
import Tilt from 'react-parallax-tilt';
import axios from 'axios';

// Assets
import logo from '../images/logo.png';
import me from '../images/me.png';
import logo_name from '../images/name.png';
import name_logo from '../images/name_logo.png';
import logos from '../images/logos.png';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Chakra + Framer Motion wrappers
const MotionBox = motion(Box);
const MotionText = motion(Text);

// ============================================================================
// DESIGN TOKENS & SHARED VISUAL IDENTITY ("THE OPTICAL CINEMA STUDIO")
// ============================================================================
const BRAND = {
    obsidian: '#121011',      // Deep cinema darkroom
    charcoal: '#1C191A',      // Elevated dark surface
    graphite: '#2B2728',      // Original brand dark #343032 refined
    alabaster: '#F8F6F2',     // Editorial gallery warm light
    pureWhite: '#FFFFFF',
    amber: '#D9A74A',         // Cinema lens coating / golden hour accent
    amberSoft: 'rgba(217, 167, 74, 0.16)',
    crimson: '#E11D48',       // REC indicator tally light
    emerald: '#10B981',       // AF-LOCK confirmation & WhatsApp studio accent
    silver: '#A6A09D',        // Metallic camera body engraving
    hairlineDark: 'rgba(255, 255, 255, 0.08)',
    hairlineLight: 'rgba(28, 25, 26, 0.1)',
    monoFont: "'JetBrains Mono', 'Courier New', monospace",
    arabicFont: "'Cairo', sans-serif",
};

// Real portfolio fallback items from Zain's database so the live showcase always renders instantly
const FALLBACK_PHOTOS = [
    { id: 'p1', image_url: 'https://i.imgur.com/g7OLcdV.jpeg', category: 'photo', title: 'تصوير بورتريه سينمائي', meta: '85mm • f/1.4 • ISO 100' },
    { id: 'p2', image_url: 'https://i.imgur.com/RQc3gij.jpeg', category: 'photo', title: 'تغطية فعاليات ومؤتمرات', meta: '35mm • f/2.0 • ISO 400' },
    { id: 'p3', image_url: 'https://i.imgur.com/ITFJ2EV.jpeg', category: 'photo', title: 'تصوير منتجات وإعلانات', meta: '90mm Macro • f/8 • Studio' },
    { id: 'p4', image_url: 'https://i.imgur.com/eU9JSLe.jpeg', category: 'photo', title: 'تكوين معماري وإضاءة', meta: '24mm • f/4.0 • ISO 160' },
    { id: 'p5', image_url: 'https://i.imgur.com/FmYkMLY.jpeg', category: 'photo', title: 'توثيق بصري احترافي', meta: '50mm • f/1.2 • RAW' },
    { id: 'p6', image_url: 'https://i.imgur.com/XLIQFg8.jpeg', category: 'photo', title: 'لقطات فنية وتفاصيل', meta: '70-200mm • f/2.8 • ISO 200' },
];

const FALLBACK_VIDEOS = [
    {
        id: 'v1',
        image_url: 'https://i.imgur.com/EKxwW8p.jpeg',
        video_url: 'https://drive.google.com/file/d/1D9mwz7XIqFsPTS7Sygzbkez1gLjfEF1g/view?usp=drive_link',
        category: 'video',
        title: 'فيلم ترويجي وتغطية سينمائية',
        meta: '4K RAW • 60FPS • CINE',
        text: 'إنتاج مرئي متكامل يوثق الحدث بزوايا سينمائية وإضاءة مدروسة تبرز هوية المشروع.',
    },
    {
        id: 'v2',
        image_url: 'https://i.imgur.com/WcDVfR6.jpeg',
        video_url: 'https://drive.google.com/file/d/1qZprNss5a7nOonECUo1SmUtA845f4ie_/view?usp=drive_link',
        category: 'video',
        title: 'قصة بصرية وتوثيق ميداني',
        meta: '4K • ANAMORPHIC • 24FPS',
        text: 'تحويل اللحظات الحية إلى سرد قصصي مؤثر للأفراد والشركات بأحدث معدات التصوير.',
    },
    {
        id: 'v3',
        image_url: 'https://i.imgur.com/U18QAY2.jpeg',
        video_url: 'https://drive.google.com/file/d/1lDYu5SXcr651eHhFxAwzbWdRDthoyEcD/view?usp=drive_link',
        category: 'drone',
        title: 'تصوير جوي وإنتاج إعلاني',
        meta: 'DRONE 5.1K • D-LOG • 120M',
        text: 'لقطات جوية بانورامية وحركة كاميرا ديناميكية تمنح مشروعك بُعداً بصرياً استثنائياً.',
    },
    {
        id: 'v4',
        image_url: 'https://i.imgur.com/lqOE7vC.jpeg',
        video_url: 'https://drive.google.com/file/d/1C7QFPgbFfB-gkAfr6ntwFj794vuDMTpU/view?usp=drive_link',
        category: 'video',
        title: 'إخراج وتغطية مشاريع كبرى',
        meta: '4K 120FPS • HDR10',
        text: 'تغطيات إعلامية احترافية للمؤتمرات والفعاليات الوطنية بمعايير بث وسينما عالمية.',
    },
    {
        id: 'v5',
        image_url: 'https://i.imgur.com/yowNFZ6.jpeg',
        video_url: 'https://drive.google.com/file/d/1Pt_tQjYdsKlnqDzfqRZGwpMYHUOAxS76/view?usp=drive_link',
        category: 'video',
        title: 'إعلان تجاري وهوية مرئية',
        meta: 'CINE MASTER • COLOR GRADED',
        text: 'صناعة محتوى إعلاني يخاطب الجمهور ويبرز تفاصيل العلامة التجارية بأبهى صورة.',
    },
];

// ============================================================================
// REUSABLE VIEWFINDER CORNER BRACKETS (SHARED DESIGN LANGUAGE)
// ============================================================================
const ViewfinderCorners = ({ color = 'rgba(255,255,255,0.25)', size = '14px', offset = '12px', thickness = '1.5px' }) => (
    <>
        <Box position="absolute" top={offset} right={offset} w={size} h={size} borderTop={thickness} borderRight={thickness} borderColor={color} pointerEvents="none" />
        <Box position="absolute" top={offset} left={offset} w={size} h={size} borderTop={thickness} borderLeft={thickness} borderColor={color} pointerEvents="none" />
        <Box position="absolute" bottom={offset} right={offset} w={size} h={size} borderBottom={thickness} borderRight={thickness} borderColor={color} pointerEvents="none" />
        <Box position="absolute" bottom={offset} left={offset} w={size} h={size} borderBottom={thickness} borderLeft={thickness} borderColor={color} pointerEvents="none" />
    </>
);

// ============================================================================
// 1. SMART MOTION LOGO COMPONENT (MULTI-RING OPTICAL APERTURE & CALLIGRAPHIC LOCK)
// ============================================================================
/**
 * Zain's logo.png consists of 3 exact concentric radial zones (measured from the 512x512 source):
 * - Center Focal Nucleus (0% -> 33% closest-side radius): The dot of 'ن' and lens sensor core
 * - Inner Calligraphic Ring (33% -> 68% closest-side radius): The inner arcs of 'ي / ن'
 * - Outer Calligraphic Ring + Diamond (68% -> 100% closest-side radius): The outer arc & diamond of 'ز'
 *
 * By isolating each concentric zone with precision CSS radial masks and pairing them with
 * SVG optical focus ticks and GSAP timelines, the actual brand logo rotates its rings
 * independently like a cinema camera lens before locking into the canonical 'زين' monogram!
 */
const SmartLensLogo = ({ activeMode, onTriggerFocus, focusLocked }) => {
    const containerRef = useRef(null);
    const outerRingRef = useRef(null);
    const innerRingRef = useRef(null);
    const coreRef = useRef(null);
    const hudRingRef = useRef(null);
    const pulseRingRef = useRef(null);

    // Initial autofocus calibration sequence + scroll-driven barrel coupling
    useGSAP(() => {
        const tl = gsap.timeline();

        // 1. Mechanical lens calibration sweep on mount
        tl.fromTo(
            outerRingRef.current,
            { rotate: -145, scale: 0.82, opacity: 0 },
            { rotate: 18, scale: 1.04, opacity: 1, duration: 0.9, ease: 'power3.out' }
        )
            .fromTo(
                innerRingRef.current,
                { rotate: 165, scale: 0.75, opacity: 0 },
                { rotate: -22, scale: 1.03, opacity: 1, duration: 0.9, ease: 'power3.out' },
                '<'
            )
            .fromTo(
                coreRef.current,
                { scale: 0, opacity: 0 },
                { scale: 1.25, opacity: 1, duration: 0.65, ease: 'back.out(2)' },
                '-=0.5'
            )
            // 2. Snap into exact 0deg calligraphic alignment ("زين" AF-LOCK)
            .to(
                [outerRingRef.current, innerRingRef.current, coreRef.current],
                {
                    rotate: 0,
                    scale: 1,
                    duration: 0.75,
                    ease: 'elastic.out(1, 0.55)',
                }
            )
            .fromTo(
                pulseRingRef.current,
                { scale: 0.75, opacity: 0.9 },
                { scale: 1.38, opacity: 0, duration: 0.9, ease: 'power2.out' },
                '-=0.65'
            );

        // Continuous subtle HUD compass rotation
        gsap.to(hudRingRef.current, {
            rotate: 360,
            duration: 48,
            repeat: -1,
            ease: 'none',
        });
    }, { scope: containerRef });

    // Re-focus mechanical shift whenever active camera mode changes
    useEffect(() => {
        if (!outerRingRef.current || !innerRingRef.current || !coreRef.current) return;
        const shiftAngle = activeMode.id === 'photo' ? 75 : activeMode.id === 'drone' ? -110 : 135;

        const tl = gsap.timeline();
        tl.to(outerRingRef.current, {
            rotate: shiftAngle,
            scale: 1.05,
            duration: 0.35,
            ease: 'power2.inOut',
        })
            .to(
                innerRingRef.current,
                {
                    rotate: -shiftAngle * 1.2,
                    scale: 0.94,
                    duration: 0.35,
                    ease: 'power2.inOut',
                },
                '<'
            )
            .to(
                coreRef.current,
                {
                    scale: 0.82,
                    duration: 0.25,
                    ease: 'power2.in',
                },
                '<'
            )
            // Snap back to canonical 0deg logo alignment so brand mark is always legible
            .to([outerRingRef.current, innerRingRef.current, coreRef.current], {
                rotate: 0,
                scale: 1,
                duration: 0.7,
                ease: 'back.out(1.7)',
            })
            .fromTo(
                pulseRingRef.current,
                { scale: 0.8, opacity: 0.85 },
                { scale: 1.4, opacity: 0, duration: 0.75, ease: 'power2.out' },
                '-=0.55'
            );
    }, [activeMode]);

    return (
        <Tilt
            tiltMaxAngleX={14}
            tiltMaxAngleY={14}
            perspective={1100}
            scale={1.03}
            transitionSpeed={1200}
            glareEnable={true}
            glareMaxOpacity={0.14}
            glareColor="#D9A74A"
            glarePosition="all"
            glareBorderRadius="9999px"
        >
            <Box
                ref={containerRef}
                onClick={onTriggerFocus}
                cursor="pointer"
                position="relative"
                w={{ base: '240px', sm: '280px', md: '340px' }}
                h={{ base: '240px', sm: '280px', md: '340px' }}
                mx="auto"
                userSelect="none"
                role="button"
                aria-label="عدسة شعار زين التفاعلية - اضغط لإعادة الضبط البؤري"
                title="اضغط لتجربة الضبط البؤري للعدسة (AF-LOCK)"
            >
                {/* Ambient Optical Backlight Glow */}
                <Box
                    position="absolute"
                    inset="-15%"
                    borderRadius="full"
                    bg={`radial-gradient(circle, ${activeMode.accent}26 0%, rgba(217,167,74,0.06) 45%, transparent 72%)`}
                    filter="blur(20px)"
                    transition="background 0.6s ease"
                    pointerEvents="none"
                />

                {/* AF-LOCK Shockwave Pulse Ring */}
                <Box
                    ref={pulseRingRef}
                    position="absolute"
                    inset="4%"
                    borderRadius="full"
                    border="1.5px solid"
                    borderColor={activeMode.accent}
                    opacity={0}
                    pointerEvents="none"
                />

                {/* Outer SVG Optical Barrel Ticks & Focal Scale Markings */}
                <Box
                    ref={hudRingRef}
                    position="absolute"
                    inset="0"
                    pointerEvents="none"
                >
                    <svg viewBox="0 0 360 360" width="100%" height="100%">
                        <defs>
                            <linearGradient id="lensGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#D9A74A" stopOpacity="0.7" />
                                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
                                <stop offset="100%" stopColor="#10B981" stopOpacity="0.6" />
                            </linearGradient>
                        </defs>
                        {/* Fine outer degree ring */}
                        <circle
                            cx="180"
                            cy="180"
                            r="174"
                            fill="none"
                            stroke="url(#lensGrad)"
                            strokeWidth="1"
                            strokeDasharray="3 9"
                            opacity="0.65"
                        />
                        {/* Segmented technical focus track */}
                        <circle
                            cx="180"
                            cy="180"
                            r="164"
                            fill="none"
                            stroke="rgba(255,255,255,0.16)"
                            strokeWidth="1.5"
                            strokeDasharray="38 22 12 22"
                        />
                        {/* Cardinal optical markers */}
                        {[0, 90, 180, 270].map((deg) => (
                            <g key={deg} transform={`rotate(${deg} 180 180)`}>
                                <line x1="180" y1="2" x2="180" y2="12" stroke="#D9A74A" strokeWidth="2" />
                            </g>
                        ))}
                    </svg>
                </Box>

                {/* Fixed Viewfinder Autofocus Brackets around the Lens */}
                <Box position="absolute" inset="8%" pointerEvents="none">
                    <ViewfinderCorners
                        color={focusLocked ? BRAND.emerald : 'rgba(255,255,255,0.28)'}
                        size="16px"
                        offset="0px"
                        thickness="2px"
                    />
                </Box>

                {/* ============================================================
                    3-LAYER CONCENTRIC MASKED BRAND LOGO (logo.png)
                   ============================================================ */}
                <Box
                    position="absolute"
                    inset="14%"
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    {/* LAYER 3: OUTER RING + DIAMOND DOT (68% -> 100% radius) */}
                    <Box
                        ref={outerRingRef}
                        position="absolute"
                        inset="0"
                        style={{
                            WebkitMaskImage: 'radial-gradient(circle closest-side at 50% 50%, transparent 0%, transparent 67.5%, black 69%, black 100%)',
                            maskImage: 'radial-gradient(circle closest-side at 50% 50%, transparent 0%, transparent 67.5%, black 69%, black 100%)',
                            transform: 'translateZ(25px)',
                        }}
                    >
                        <Image
                            src={logo}
                            alt="Zain Outer Lens Ring"
                            w="full"
                            h="full"
                            objectFit="contain"
                            filter="brightness(0) invert(1) drop-shadow(0 0 12px rgba(255,255,255,0.2))"
                            draggable={false}
                        />
                    </Box>

                    {/* LAYER 2: INNER BROKEN RING (33% -> 68% radius) */}
                    <Box
                        ref={innerRingRef}
                        position="absolute"
                        inset="0"
                        style={{
                            WebkitMaskImage: 'radial-gradient(circle closest-side at 50% 50%, transparent 0%, transparent 33%, black 34.5%, black 67%, transparent 68.5%)',
                            maskImage: 'radial-gradient(circle closest-side at 50% 50%, transparent 0%, transparent 33%, black 34.5%, black 67%, transparent 68.5%)',
                            transform: 'translateZ(45px)',
                        }}
                    >
                        <Image
                            src={logo}
                            alt="Zain Inner Aperture Ring"
                            w="full"
                            h="full"
                            objectFit="contain"
                            filter="brightness(0) invert(1)"
                            opacity={0.92}
                            draggable={false}
                        />
                    </Box>

                    {/* LAYER 1: CENTER FOCAL NUCLEUS (0% -> 33% radius) */}
                    <Box
                        ref={coreRef}
                        position="absolute"
                        inset="0"
                        style={{
                            WebkitMaskImage: 'radial-gradient(circle closest-side at 50% 50%, black 0%, black 32%, transparent 33.5%)',
                            maskImage: 'radial-gradient(circle closest-side at 50% 50%, black 0%, black 32%, transparent 33.5%)',
                            transform: 'translateZ(65px)',
                        }}
                    >
                        <Image
                            src={logo}
                            alt="Zain Core Focal Sensor"
                            w="full"
                            h="full"
                            objectFit="contain"
                            filter="brightness(0) invert(1)"
                            draggable={false}
                        />
                        {/* Subtle optical reflection inside the center lens core */}
                        <Box
                            position="absolute"
                            top="39%"
                            left="39%"
                            w="22%"
                            h="22%"
                            borderRadius="full"
                            bg={`radial-gradient(circle at 35% 35%, ${activeMode.accent}66, transparent 70%)`}
                            pointerEvents="none"
                        />
                    </Box>
                </Box>

                {/* Live Autofocus Status Pill under the Lens */}
                <HStack
                    position="absolute"
                    bottom="-10px"
                    left="50%"
                    transform="translateX(-50%)"
                    bg="rgba(18, 16, 17, 0.9)"
                    border="1px solid"
                    borderColor={focusLocked ? BRAND.emerald : 'rgba(255,255,255,0.18)'}
                    px={3.5}
                    py={1}
                    borderRadius="full"
                    spacing={2}
                    boxShadow="0 8px 25px rgba(0,0,0,0.5)"
                    whiteSpace="nowrap"
                >
                    <Box
                        w="7px"
                        h="7px"
                        borderRadius="full"
                        bg={focusLocked ? BRAND.emerald : BRAND.amber}
                        boxShadow={`0 0 10px ${focusLocked ? BRAND.emerald : BRAND.amber}`}
                    />
                    <Text
                        fontFamily={BRAND.monoFont}
                        fontSize="10px"
                        color="white"
                        letterSpacing="1.5px"
                        fontWeight="700"
                    >
                        {focusLocked ? `AF-LOCK • ${activeMode.focal}` : 'CALIBRATING...'}
                    </Text>
                </HStack>
            </Box>
        </Tilt>
    );
};

// ============================================================================
// 2. HERO SECTION (OPTICAL VIEWFINDER & INTERACTIVE MODE SWITCHER)
// ============================================================================
const HERO_MODES = [
    {
        id: 'photo',
        labelEn: 'PHOTOGRAPHY',
        labelAr: 'التصوير الفوتوغرافي',
        icon: 'mdi:camera-iris',
        focal: '50mm f/1.2',
        iso: 'ISO 100',
        shutter: '1/4000s',
        format: 'RAW 14-BIT',
        accent: '#D9A74A',
        bgImage: 'https://i.imgur.com/g7OLcdV.jpeg',
        tagline: 'توثيق اللحظات بعدسة سينمائية تحوّل التفاصيل العابرة إلى أعمال فنية خالدة',
    },
    {
        id: 'drone',
        labelEn: 'AERIAL DRONE',
        labelAr: 'التصوير الجوي بالدرون',
        icon: 'mdi:quadcopter',
        focal: '24mm f/2.8',
        iso: 'ALT 120M',
        shutter: '5.1K 60FPS',
        format: 'D-LOG M',
        accent: '#38BDF8',
        bgImage: 'https://i.imgur.com/U18QAY2.jpeg',
        tagline: 'زوايا جوية بانورامية تمنح المشاريع الكبرى والفعاليات بُعداً بصرياً غير مسبوق',
    },
    {
        id: 'video',
        labelEn: 'CINEMATOGRAPHY',
        labelAr: 'الإنتاج المرئي والفيديو',
        icon: 'mdi:video-vintage',
        focal: '35mm T1.5',
        iso: '800 EI',
        shutter: '24.00 FPS',
        format: 'CINE 4K RAW',
        accent: '#10B981',
        bgImage: 'https://i.imgur.com/EKxwW8p.jpeg',
        tagline: 'صناعة أفلام ترويجية وتغطيات إعلامية تروي قصتك بإيقاع بصري وإضاءة احترافية',
    },
];

const HeroSection = () => {
    const [activeModeIdx, setActiveModeIdx] = useState(0);
    const [focusLocked, setFocusLocked] = useState(true);
    const activeMode = HERO_MODES[activeModeIdx];

    const handleTriggerFocus = () => {
        setFocusLocked(false);
        setActiveModeIdx((prev) => (prev + 1) % HERO_MODES.length);
        setTimeout(() => setFocusLocked(true), 450);
    };

    const handleSelectMode = (idx) => {
        if (idx === activeModeIdx) {
            handleTriggerFocus();
            return;
        }
        setFocusLocked(false);
        setActiveModeIdx(idx);
        setTimeout(() => setFocusLocked(true), 400);
    };

    return (
        <Box
            id="home"
            position="relative"
            minH="100vh"
            w="full"
            bg={BRAND.obsidian}
            color="white"
            overflow="hidden"
            pt={{ base: '95px', md: '115px' }}
            pb={{ base: '40px', md: '50px' }}
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
        >
            {/* Dynamic Ambient Backdrop Image from Zain's Portfolio based on selected lens mode */}
            <AnimatePresence mode="wait">
                <MotionBox
                    key={activeMode.id}
                    position="absolute"
                    inset="0"
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 0.22, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                    pointerEvents="none"
                >
                    <Image
                        src={activeMode.bgImage}
                        alt={activeMode.labelAr}
                        w="full"
                        h="full"
                        objectFit="cover"
                        filter="grayscale(40%) contrast(115%)"
                    />
                </MotionBox>
            </AnimatePresence>

            {/* Darkroom Vignette & Architectural Grid Overlay */}
            <Box
                position="absolute"
                inset="0"
                bgGradient={`radial(circle at 50% 42%, rgba(18,16,17,0.55) 0%, rgba(18,16,17,0.92) 65%, ${BRAND.obsidian} 100%)`}
                pointerEvents="none"
            />
            <Box
                position="absolute"
                inset="0"
                opacity={0.07}
                backgroundImage="linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)"
                backgroundSize={{ base: '48px 48px', md: '80px 80px' }}
                pointerEvents="none"
            />

            {/* Viewfinder Frame Container */}
            <Container maxW="1400px" position="relative" zIndex={2} flex="1" display="flex" flexDirection="column" justifyContent="center">
                {/* Top Camera Viewfinder HUD Bar */}
                <Flex
                    justify="space-between"
                    align="center"
                    px={{ base: 3, md: 6 }}
                    py={2.5}
                    mb={{ base: 6, md: 8 }}
                    border="1px solid"
                    borderColor={BRAND.hairlineDark}
                    bg="rgba(28, 25, 26, 0.55)"
                    backdropFilter="blur(12px)"
                    borderRadius="full"
                    dir="ltr"
                >
                    <HStack spacing={{ base: 2, md: 4 }}>
                        <HStack spacing={1.5}>
                            <MotionBox
                                w="8px"
                                h="8px"
                                borderRadius="full"
                                bg={BRAND.crimson}
                                animate={{ opacity: [1, 0.25, 1] }}
                                transition={{ duration: 1.6, repeat: Infinity }}
                            />
                            <Text fontFamily={BRAND.monoFont} fontSize={{ base: '10px', md: '11px' }} fontWeight="700" letterSpacing="1.5px" color="white">
                                REC
                            </Text>
                        </HStack>
                        <Text fontFamily={BRAND.monoFont} fontSize={{ base: '10px', md: '11px' }} color={BRAND.silver} display={{ base: 'none', sm: 'block' }}>
                            {activeMode.format}
                        </Text>
                    </HStack>

                    <HStack spacing={{ base: 3, md: 6 }} fontFamily={BRAND.monoFont} fontSize={{ base: '10px', md: '11px' }} color="whiteAlpha.800">
                        <Text color={activeMode.accent} fontWeight="700">{activeMode.focal}</Text>
                        <Text>{activeMode.shutter}</Text>
                        <Text display={{ base: 'none', md: 'block' }}>{activeMode.iso}</Text>
                    </HStack>

                    <HStack spacing={2}>
                        <Badge
                            bg="whiteAlpha.100"
                            color={BRAND.amber}
                            border="1px solid"
                            borderColor="whiteAlpha.200"
                            fontFamily={BRAND.monoFont}
                            fontSize="10px"
                            px={2.5}
                            py={0.5}
                            borderRadius="full"
                        >
                            RIYADH • KSA
                        </Badge>
                    </HStack>
                </Flex>

                {/* Center Stage: Interactive Smart Motion Logo + Wordmark + Value Proposition */}
                <VStack spacing={{ base: 6, md: 7 }} textAlign="center" my="auto" py={{ base: 2, md: 4 }}>
                    {/* Smart Multi-Ring Motion Logo */}
                    <SmartLensLogo
                        activeMode={activeMode}
                        onTriggerFocus={handleTriggerFocus}
                        focusLocked={focusLocked}
                    />

                    {/* Bilingual Brand Name Lockup (name.png inverted to crisp white + subtitle) */}
                    <VStack spacing={3} maxW="760px" mx="auto" px={4}>
                        <Image
                            src={logo_name}
                            alt="Zain Alabdin - زين العابدين"
                            w={{ base: '175px', sm: '210px', md: '260px' }}
                            objectFit="contain"
                            filter="brightness(0) invert(1)"
                            mt={2}
                        />

                        <HStack spacing={3} justify="center" pt={1}>
                            <Box w={{ base: '24px', md: '45px' }} h="1px" bg={BRAND.amber} opacity={0.6} />
                            <Text
                                fontSize={{ base: 'xs', md: 'sm' }}
                                color={BRAND.amber}
                                fontWeight="700"
                                letterSpacing="3px"
                                textTransform="uppercase"
                            >
                                مصور فوتوغرافي وصانع أفلام سينمائية
                            </Text>
                            <Box w={{ base: '24px', md: '45px' }} h="1px" bg={BRAND.amber} opacity={0.6} />
                        </HStack>

                        <AnimatePresence mode="wait">
                            <MotionText
                                key={activeMode.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.35 }}
                                fontSize={{ base: 'md', md: 'xl' }}
                                color="whiteAlpha.800"
                                fontWeight="300"
                                lineHeight="1.8"
                                maxW="620px"
                            >
                                {activeMode.tagline}
                            </MotionText>
                        </AnimatePresence>
                    </VStack>

                    {/* Quick Action CTAs */}
                    <HStack spacing={4} pt={1} flexWrap="wrap" justify="center">
                        <Button
                            as="a"
                            href="#services"
                            size="lg"
                            bg="white"
                            color={BRAND.obsidian}
                            rounded="full"
                            px={{ base: 7, md: 9 }}
                            h={{ base: '50px', md: '54px' }}
                            fontSize={{ base: 'sm', md: 'md' }}
                            fontWeight="800"
                            rightIcon={<Iconify icon="mdi:compass-outline" width="20" height="20" />}
                            _hover={{
                                bg: BRAND.amber,
                                color: BRAND.obsidian,
                                transform: 'translateY(-2px)',
                                boxShadow: '0 12px 30px rgba(217, 167, 74, 0.35)',
                            }}
                            transition="all 0.3s ease"
                        >
                            استكشف الأعمال والخدمات
                        </Button>
                        <Button
                            as="a"
                            href="#contact"
                            size="lg"
                            variant="outline"
                            color="white"
                            borderColor="whiteAlpha.400"
                            rounded="full"
                            px={{ base: 6, md: 8 }}
                            h={{ base: '50px', md: '54px' }}
                            fontSize={{ base: 'sm', md: 'md' }}
                            fontWeight="600"
                            leftIcon={<Iconify icon="mdi:whatsapp" width="20" height="20" color={BRAND.emerald} />}
                            _hover={{
                                bg: 'whiteAlpha.100',
                                borderColor: 'white',
                                transform: 'translateY(-2px)',
                            }}
                            transition="all 0.3s ease"
                        >
                            احجز جلستك الآن
                        </Button>
                    </HStack>
                </VStack>

                {/* Bottom Interactive Camera Mode Dock (Works on Mobile Touch & Desktop Hover/Click) */}
                <Box mt={{ base: 8, md: 10 }} mx="auto" w="full" maxW="760px">
                    <SimpleGrid
                        columns={3}
                        spacing={{ base: 2, md: 4 }}
                        p={{ base: 1.5, md: 2 }}
                        bg="rgba(28, 25, 26, 0.75)"
                        backdropFilter="blur(20px)"
                        border="1px solid"
                        borderColor={BRAND.hairlineDark}
                        borderRadius="2xl"
                        boxShadow="0 20px 50px rgba(0,0,0,0.45)"
                    >
                        {HERO_MODES.map((mode, idx) => {
                            const isSelected = idx === activeModeIdx;
                            return (
                                <Box
                                    key={mode.id}
                                    as="button"
                                    type="button"
                                    onClick={() => handleSelectMode(idx)}
                                    position="relative"
                                    py={{ base: 3, md: 3.5 }}
                                    px={{ base: 2, md: 4 }}
                                    borderRadius="xl"
                                    transition="all 0.3s ease"
                                    bg={isSelected ? 'whiteAlpha.100' : 'transparent'}
                                    border="1px solid"
                                    borderColor={isSelected ? mode.accent : 'transparent'}
                                    _hover={{ bg: 'whiteAlpha.100' }}
                                    textAlign="center"
                                >
                                    <VStack spacing={1.5}>
                                        <Flex
                                            w={{ base: '34px', md: '40px' }}
                                            h={{ base: '34px', md: '40px' }}
                                            borderRadius="full"
                                            align="center"
                                            justify="center"
                                            bg={isSelected ? `${mode.accent}22` : 'whiteAlpha.50'}
                                            color={isSelected ? mode.accent : 'whiteAlpha.700'}
                                            transition="all 0.3s"
                                        >
                                            <Iconify icon={mode.icon} width="22" height="22" />
                                        </Flex>
                                        <Text
                                            fontSize={{ base: 'xs', md: 'sm' }}
                                            fontWeight="700"
                                            color={isSelected ? 'white' : 'whiteAlpha.700'}
                                            noOfLines={1}
                                        >
                                            {mode.labelAr}
                                        </Text>
                                        <Text
                                            fontFamily={BRAND.monoFont}
                                            fontSize="9px"
                                            color={isSelected ? mode.accent : 'whiteAlpha.500'}
                                            letterSpacing="1.5px"
                                            display={{ base: 'none', sm: 'block' }}
                                        >
                                            {mode.labelEn}
                                        </Text>
                                    </VStack>
                                </Box>
                            );
                        })}
                    </SimpleGrid>
                </Box>
            </Container>
        </Box>
    );
};

// ============================================================================
// 3. TELEMETRY STATS SECTION (GSAP SCROLLTRIGGER + APERTURE DIAL GAUGES)
// ============================================================================
const STATS_DATA = [
    {
        id: 'exp',
        num: 9,
        suffix: '+',
        label: 'سنوات من الخبرة',
        sublabel: 'احترافية مستمرة في صناعة الصورة',
        code: 'EXP // F-STOP 1.4',
        icon: 'mdi:camera-metering-spot',
        progress: 82,
    },
    {
        id: 'clients',
        num: 750,
        suffix: '+',
        label: 'عميل وشريك نجاح',
        sublabel: 'ثقة الجهات الحكومية والشركات والأفراد',
        code: 'CLIENTS // ISO 100',
        icon: 'mdi:account-check-outline',
        progress: 90,
    },
    {
        id: 'projects',
        num: 2300,
        suffix: '+',
        label: 'مشروع وتغطية منجزة',
        sublabel: 'فوتوغرافي، أفلام ترويجية، وتصوير درون',
        code: 'FRAMES // 4K RAW',
        icon: 'mdi:filmstrip-box-multiple',
        progress: 96,
    },
];

const TelemetryStatCard = ({ stat, index }) => {
    const cardRef = useRef(null);
    const numRef = useRef(null);
    const ringRef = useRef(null);
    const circumference = 2 * Math.PI * 52; // r=52

    useGSAP(() => {
        const counterObj = { val: 0 };

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: cardRef.current,
                start: 'top 85%',
                toggleActions: 'play none none none',
            },
        });

        tl.fromTo(
            cardRef.current,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, delay: index * 0.15, ease: 'power3.out' }
        )
            .to(
                counterObj,
                {
                    val: stat.num,
                    duration: 2.2,
                    ease: 'power3.out',
                    onUpdate: () => {
                        if (numRef.current) {
                            numRef.current.textContent = `${Math.floor(counterObj.val).toLocaleString('en-US')}${stat.suffix}`;
                        }
                    },
                },
                '-=0.4'
            )
            .fromTo(
                ringRef.current,
                { strokeDashoffset: circumference },
                {
                    strokeDashoffset: circumference * (1 - stat.progress / 100),
                    duration: 2.2,
                    ease: 'power3.out',
                },
                '<'
            );
    }, { scope: cardRef });

    return (
        <Tilt
            tiltMaxAngleX={8}
            tiltMaxAngleY={8}
            glareEnable={true}
            glareMaxOpacity={0.08}
            glareColor="#D9A74A"
            glarePosition="all"
            glareBorderRadius="20px"
        >
            <Box
                ref={cardRef}
                position="relative"
                bg="rgba(255, 255, 255, 0.03)"
                border="1px solid"
                borderColor={BRAND.hairlineDark}
                borderRadius="2xl"
                p={{ base: 6, md: 8 }}
                overflow="hidden"
                transition="border-color 0.3s ease"
                _hover={{ borderColor: 'rgba(217, 167, 74, 0.45)' }}
                h="full"
            >
                <ViewfinderCorners color="rgba(255,255,255,0.14)" size="10px" offset="10px" />

                {/* Top Telemetry Code */}
                <Flex justify="space-between" align="center" mb={6} dir="ltr">
                    <Text fontFamily={BRAND.monoFont} fontSize="11px" color={BRAND.amber} letterSpacing="1.5px">
                        {stat.code}
                    </Text>
                    <Iconify icon={stat.icon} width="20" height="20" color="rgba(255,255,255,0.4)" />
                </Flex>

                {/* Circular Lens Dial + Animated Counter */}
                <Flex align="center" gap={{ base: 5, md: 6 }}>
                    <Box position="relative" w="116px" h="116px" flexShrink={0}>
                        <svg viewBox="0 0 120 120" width="100%" height="100%">
                            {/* Background dial ticks */}
                            <circle
                                cx="60"
                                cy="60"
                                r="52"
                                fill="none"
                                stroke="rgba(255,255,255,0.08)"
                                strokeWidth="6"
                            />
                            <circle
                                cx="60"
                                cy="60"
                                r="43"
                                fill="none"
                                stroke="rgba(255,255,255,0.12)"
                                strokeWidth="1"
                                strokeDasharray="2 6"
                            />
                            {/* Animated Aperture Progress Arc */}
                            <circle
                                ref={ringRef}
                                cx="60"
                                cy="60"
                                r="52"
                                fill="none"
                                stroke={BRAND.amber}
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={circumference}
                                transform="rotate(-90 60 60)"
                            />
                        </svg>
                        <Flex
                            position="absolute"
                            inset="0"
                            align="center"
                            justify="center"
                            direction="column"
                        >
                            <Text
                                ref={numRef}
                                fontFamily={BRAND.monoFont}
                                fontSize={{ base: '2xl', md: '2xl' }}
                                fontWeight="900"
                                color="white"
                                dir="ltr"
                            >
                                0+
                            </Text>
                        </Flex>
                    </Box>

                    <VStack align="flex-start" spacing={1.5} textAlign="right">
                        <Heading fontSize={{ base: 'xl', md: '2xl' }} fontWeight="800" color="white" fontFamily={BRAND.arabicFont}>
                            {stat.label}
                        </Heading>
                        <Text fontSize={{ base: 'xs', md: 'sm' }} color="whiteAlpha.600" lineHeight="1.7">
                            {stat.sublabel}
                        </Text>
                    </VStack>
                </Flex>

                {/* Bottom Focus Scale Ruler */}
                <Flex mt={6} pt={3} borderTop="1px solid" borderColor="whiteAlpha.100" justify="space-between" align="center" dir="ltr">
                    {[0.5, 0.7, 1.0, 1.5, 2.0, 3.0, 5.0, '∞'].map((mark, i) => (
                        <VStack key={i} spacing={1}>
                            <Box w="1px" h={i % 2 === 0 ? '7px' : '4px'} bg={i === 7 ? BRAND.amber : 'whiteAlpha.300'} />
                            <Text fontFamily={BRAND.monoFont} fontSize="8px" color={i === 7 ? BRAND.amber : 'whiteAlpha.400'}>
                                {mark}
                            </Text>
                        </VStack>
                    ))}
                </Flex>
            </Box>
        </Tilt>
    );
};

const TelemetryStatsSection = () => (
    <Box
        bg={BRAND.charcoal}
        py={{ base: 16, md: 24 }}
        borderTop="1px solid"
        borderBottom="1px solid"
        borderColor={BRAND.hairlineDark}
        position="relative"
    >
        <Container maxW="1400px">
            <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={{ base: 6, md: 8 }}>
                {STATS_DATA.map((stat, i) => (
                    <TelemetryStatCard key={stat.id} stat={stat} index={i} />
                ))}
            </SimpleGrid>
        </Container>
    </Box>
);

// ============================================================================
// 4. INTERACTIVE SERVICES & LIVE PORTFOLIO FILMSTRIP SECTION
// ============================================================================
const SERVICE_PILLARS = [
    {
        id: 'photography',
        badge: 'STILL PHOTOGRAPHY // 01',
        title: 'التصوير الفوتوغرافي الاحترافي',
        subtitle: 'إضاءة مدروسة وتكوين بصري يبرز أدق التفاصيل',
        description: 'نحول اللحظات والمنتجات والمعالم إلى صور فوتوغرافية عالية الدقة تترك انطباعاً دائماً لدى جمهورك.',
        icon: 'mdi:camera-iris',
        route: '/all-photos',
        ctaText: 'تصفح معرض الصور الكامل',
        coverImage: 'https://i.imgur.com/ITFJ2EV.jpeg',
        accent: BRAND.amber,
        specialties: [
            { title: 'تصوير البورتريه والشخصيات', en: 'Executive & Editorial Portraits', icon: 'mdi:account-tie-outline' },
            { title: 'تصوير المطاعم والأطعمة', en: 'Culinary & Hospitality Styling', icon: 'mdi:silverware-fork-knife' },
            { title: 'تصوير المنتجات والإعلانات', en: 'Commercial Product Studio', icon: 'mdi:cube-scan' },
            { title: 'توثيق المؤتمرات والفعاليات', en: 'Corporate & VIP Events', icon: 'mdi:spotlight-beam' },
        ],
    },
    {
        id: 'videography',
        badge: 'CINEMA & AERIAL DRONE // 02',
        title: 'الإنتاج المرئي وتصوير الدرون',
        subtitle: 'سرد قصصي سينمائي من الأرض ومن السماء',
        description: 'صناعة محتوى فيديو احترافي يجمع بين حركة الكاميرا السينمائية والتصوير الجوي بالدرون والتلوين الاحترافي.',
        icon: 'mdi:video-vintage',
        route: '/all-videos',
        ctaText: 'تصفح معرض الفيديو الكامل',
        coverImage: 'https://i.imgur.com/WcDVfR6.jpeg',
        accent: BRAND.emerald,
        specialties: [
            { title: 'تغطيات إعلامية وميدانية', en: 'Live Media & Event Coverage', icon: 'mdi:video-wireless-outline' },
            { title: 'أفلام تعريفية ووثائقية', en: 'Corporate Brand Documentaries', icon: 'mdi:movie-open-play-outline' },
            { title: 'التصوير الجوي بالدرون', en: '4K/5.1K Aerial Drone Cinema', icon: 'mdi:quadcopter' },
            { title: 'إعلانات تجارية وترويجية', en: 'High-Impact Commercial Campaigns', icon: 'mdi:bullhorn-variant-outline' },
        ],
    },
];

const ServicesAndPortfolioSection = () => {
    const [activePillar, setActivePillar] = useState('photography');
    const [portfolioFilter, setPortfolioFilter] = useState('all'); // 'all' | 'photo' | 'video'
    const [photos, setPhotos] = useState(FALLBACK_PHOTOS);
    const [videos, setVideos] = useState(FALLBACK_VIDEOS);
    const [selectedLightboxItem, setSelectedLightboxItem] = useState(null);
    const { isOpen, onOpen, onClose } = useDisclosure();

    // Embla Carousel for the Live Portfolio Filmstrip (supports RTL touch dragging)
    const [emblaRef, emblaApi] = useEmblaCarousel(
        {
            loop: true,
            direction: 'rtl',
            align: 'start',
            dragFree: true,
        },
        [Autoplay({ delay: 3800, stopOnInteraction: false, stopOnMouseEnter: true })]
    );

    const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

    // Fetch live items if backend is running, seamlessly merging or falling back to real DB snapshots
    useEffect(() => {
        let isMounted = true;
        const loadLiveMedia = async () => {
            try {
                const [pRes, vRes] = await Promise.allSettled([
                    axios.get('http://192.168.100.237:8000/get-all-photos/', { timeout: 2500 }),
                    axios.get('http://192.168.100.237:8000/get-all-videos/', { timeout: 2500 }),
                ]);
                if (!isMounted) return;
                if (pRes.status === 'fulfilled' && Array.isArray(pRes.value.data) && pRes.value.data.length > 0) {
                    setPhotos(
                        pRes.value.data.map((p, idx) => ({
                            id: `live-p-${p.id}`,
                            image_url: p.image_url,
                            category: 'photo',
                            title: FALLBACK_PHOTOS[idx % FALLBACK_PHOTOS.length]?.title || 'عمل فوتوغرافي مختار',
                            meta: FALLBACK_PHOTOS[idx % FALLBACK_PHOTOS.length]?.meta || 'RAW • FULL FRAME',
                        }))
                    );
                }
                if (vRes.status === 'fulfilled' && Array.isArray(vRes.value.data) && vRes.value.data.length > 0) {
                    setVideos(
                        vRes.value.data.map((v, idx) => ({
                            id: `live-v-${v.id}`,
                            image_url: v.image_url,
                            video_url: v.video_url,
                            text: v.text,
                            category: 'video',
                            title: FALLBACK_VIDEOS[idx % FALLBACK_VIDEOS.length]?.title || 'إنتاج مرئي سينمائي',
                            meta: FALLBACK_VIDEOS[idx % FALLBACK_VIDEOS.length]?.meta || '4K CINE • 60FPS',
                        }))
                    );
                }
            } catch {
                // Silent fallback to real database items
            }
        };
        loadLiveMedia();
        return () => {
            isMounted = false;
        };
    }, []);

    // Interleave photos and videos for a rich cinema reel
    const combinedItems = React.useMemo(() => {
        if (portfolioFilter === 'photo') return photos;
        if (portfolioFilter === 'video') return videos;
        const mixed = [];
        const maxLen = Math.max(photos.length, videos.length);
        for (let i = 0; i < maxLen; i++) {
            if (photos[i]) mixed.push(photos[i]);
            if (videos[i]) mixed.push(videos[i]);
        }
        return mixed;
    }, [photos, videos, portfolioFilter]);

    const handleItemClick = (item) => {
        if (item.video_url) {
            window.open(item.video_url, '_blank', 'noopener,noreferrer');
        } else {
            setSelectedLightboxItem(item);
            onOpen();
        }
    };

    return (
        <Box
            id="services"
            bg={BRAND.obsidian}
            color="white"
            py={{ base: 20, md: 32 }}
            position="relative"
            overflow="hidden"
        >
            <Container maxW="1400px">
                {/* Section Header */}
                <Flex
                    direction={{ base: 'column', md: 'row' }}
                    justify="space-between"
                    align={{ base: 'flex-start', md: 'flex-end' }}
                    mb={{ base: 12, md: 16 }}
                    gap={6}
                >
                    <VStack align="flex-start" spacing={3}>
                        <HStack spacing={2}>
                            <Box w="8px" h="8px" borderRadius="full" bg={BRAND.amber} />
                            <Text fontFamily={BRAND.monoFont} fontSize="xs" color={BRAND.amber} letterSpacing="2px">
                                OPTICAL SERVICES & PORTFOLIO // خدماتنا وأعمالنا
                            </Text>
                        </HStack>
                        <Heading fontSize={{ base: '3xl', md: '5xl', lg: '6xl' }} fontWeight="900" fontFamily={BRAND.arabicFont} lineHeight="1.2">
                            استوديو الرؤية المتكاملة
                        </Heading>
                    </VStack>
                    <Text fontSize={{ base: 'md', md: 'lg' }} color="whiteAlpha.700" maxW="460px" fontWeight="300">
                        تغطية شاملة تجمع بين دقة الفوتوغراف وحيوية السينما وزوايا الدرون لنقدم لمشروعك حضوراً بصرياً لا يُنسى.
                    </Text>
                </Flex>

                {/* Part A: Interactive Dual-Lens Studio Cards */}
                <Grid templateColumns={{ base: '1fr', lg: 'repeat(12, 1fr)' }} gap={{ base: 6, lg: 8 }} mb={{ base: 20, md: 28 }}>
                    {SERVICE_PILLARS.map((pillar) => {
                        const isExpanded = activePillar === pillar.id;
                        return (
                            <GridItem
                                key={pillar.id}
                                colSpan={{ base: 12, lg: isExpanded ? 7 : 5 }}
                                transition="all 0.55s cubic-bezier(0.16, 1, 0.3, 1)"
                            >
                                <Box
                                    onMouseEnter={() => setActivePillar(pillar.id)}
                                    onClick={() => setActivePillar(pillar.id)}
                                    position="relative"
                                    borderRadius="3xl"
                                    overflow="hidden"
                                    border="1px solid"
                                    borderColor={isExpanded ? pillar.accent : BRAND.hairlineDark}
                                    bg={BRAND.charcoal}
                                    minH={{ base: 'auto', lg: '560px' }}
                                    p={{ base: 6, sm: 8, md: 10 }}
                                    display="flex"
                                    flexDirection="column"
                                    justifyContent="space-between"
                                    cursor="pointer"
                                    role="group"
                                    boxShadow={isExpanded ? '0 25px 70px rgba(0,0,0,0.55)' : 'none'}
                                    transition="all 0.4s ease"
                                >
                                    {/* Background Cover Image with Zoom Effect */}
                                    <Box
                                        position="absolute"
                                        inset="0"
                                        opacity={isExpanded ? 0.28 : 0.14}
                                        transition="all 0.7s ease"
                                        _groupHover={{ transform: 'scale(1.05)' }}
                                        pointerEvents="none"
                                    >
                                        <Image
                                            src={pillar.coverImage}
                                            alt={pillar.title}
                                            w="full"
                                            h="full"
                                            objectFit="cover"
                                        />
                                    </Box>
                                    <Box
                                        position="absolute"
                                        inset="0"
                                        bgGradient={`linear(to-t, ${BRAND.obsidian} 15%, rgba(18,16,17,0.82) 60%, rgba(18,16,17,0.65) 100%)`}
                                        pointerEvents="none"
                                    />

                                    {/* Card Top Bar */}
                                    <Flex position="relative" zIndex={2} justify="space-between" align="center" mb={6}>
                                        <Badge
                                            bg="whiteAlpha.100"
                                            color={pillar.accent}
                                            fontFamily={BRAND.monoFont}
                                            fontSize="10px"
                                            px={3}
                                            py={1}
                                            borderRadius="full"
                                            border="1px solid"
                                            borderColor="whiteAlpha.200"
                                        >
                                            {pillar.badge}
                                        </Badge>
                                        <Flex
                                            w="48px"
                                            h="48px"
                                            borderRadius="2xl"
                                            bg={isExpanded ? pillar.accent : 'whiteAlpha.100'}
                                            color={isExpanded ? BRAND.obsidian : 'white'}
                                            align="center"
                                            justify="center"
                                            transition="all 0.3s ease"
                                        >
                                            <Iconify icon={pillar.icon} width="26" height="26" />
                                        </Flex>
                                    </Flex>

                                    {/* Card Main Body & 4 Specialties Grid */}
                                    <VStack position="relative" zIndex={2} align="flex-start" spacing={6} my="auto">
                                        <Box>
                                            <Heading fontSize={{ base: '2xl', md: '4xl' }} fontWeight="900" mb={2} fontFamily={BRAND.arabicFont}>
                                                {pillar.title}
                                            </Heading>
                                            <Text fontSize={{ base: 'sm', md: 'md' }} color="whiteAlpha.800" lineHeight="1.8">
                                                {pillar.description}
                                            </Text>
                                        </Box>

                                        <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3} w="full">
                                            {pillar.specialties.map((spec, idx) => (
                                                <HStack
                                                    key={idx}
                                                    p={3.5}
                                                    bg="rgba(255, 255, 255, 0.05)"
                                                    backdropFilter="blur(10px)"
                                                    border="1px solid"
                                                    borderColor="whiteAlpha.100"
                                                    borderRadius="xl"
                                                    spacing={3}
                                                    _hover={{ bg: 'whiteAlpha.100', borderColor: pillar.accent }}
                                                    transition="all 0.25s ease"
                                                >
                                                    <Flex
                                                        w="36px"
                                                        h="36px"
                                                        borderRadius="lg"
                                                        bg="whiteAlpha.100"
                                                        color={pillar.accent}
                                                        align="center"
                                                        justify="center"
                                                        flexShrink={0}
                                                    >
                                                        <Iconify icon={spec.icon} width="20" height="20" />
                                                    </Flex>
                                                    <VStack align="flex-start" spacing={0}>
                                                        <Text fontSize="sm" fontWeight="700" color="white">
                                                            {spec.title}
                                                        </Text>
                                                        <Text fontFamily={BRAND.monoFont} fontSize="10px" color="whiteAlpha.600">
                                                            {spec.en}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                            ))}
                                        </SimpleGrid>
                                    </VStack>

                                    {/* Card Footer CTA */}
                                    <Flex position="relative" zIndex={2} pt={8} justify="space-between" align="center" flexWrap="wrap" gap={4}>
                                        <Button
                                            as={RouterLink}
                                            to={pillar.route}
                                            size="lg"
                                            bg={isExpanded ? pillar.accent : 'whiteAlpha.200'}
                                            color={isExpanded ? BRAND.obsidian : 'white'}
                                            rounded="full"
                                            px={8}
                                            fontWeight="800"
                                            fontSize="sm"
                                            leftIcon={<Iconify icon="mdi:arrow-left" width="18" height="18" />}
                                            _hover={{
                                                bg: 'white',
                                                color: BRAND.obsidian,
                                                transform: 'translateX(-4px)',
                                            }}
                                            transition="all 0.3s ease"
                                        >
                                            {pillar.ctaText}
                                        </Button>
                                    </Flex>
                                </Box>
                            </GridItem>
                        );
                    })}
                </Grid>

                {/* Part B: Live Interactive Filmstrip Carousel (Embla Carousel) */}
                <Box
                    p={{ base: 5, sm: 7, md: 10 }}
                    bg={BRAND.charcoal}
                    border="1px solid"
                    borderColor={BRAND.hairlineDark}
                    borderRadius="3xl"
                    position="relative"
                >
                    <ViewfinderCorners color="rgba(255,255,255,0.18)" size="14px" offset="14px" />

                    {/* Filmstrip Header & Filter Controls */}
                    <Flex
                        direction={{ base: 'column', md: 'row' }}
                        justify="space-between"
                        align={{ base: 'flex-start', md: 'center' }}
                        mb={8}
                        gap={4}
                    >
                        <VStack align="flex-start" spacing={1}>
                            <HStack spacing={2}>
                                <Iconify icon="mdi:filmstrip" width="20" height="20" color={BRAND.amber} />
                                <Text fontFamily={BRAND.monoFont} fontSize="xs" color={BRAND.amber} letterSpacing="2px">
                                    LIVE REEL // شريط الأعمال المختارة
                                </Text>
                            </HStack>
                            <Heading fontSize={{ base: '2xl', md: '3xl' }} fontWeight="800" fontFamily={BRAND.arabicFont}>
                                لقطات حية من عدسة زين
                            </Heading>
                        </VStack>

                        {/* Filter Pills + Carousel Arrows */}
                        <Flex align="center" gap={3} flexWrap="wrap" w={{ base: 'full', md: 'auto' }} justify="space-between">
                            <HStack
                                bg={BRAND.obsidian}
                                p={1}
                                borderRadius="full"
                                border="1px solid"
                                borderColor={BRAND.hairlineDark}
                                spacing={1}
                            >
                                {[
                                    { id: 'all', label: 'الكل' },
                                    { id: 'photo', label: 'فوتوغرافي' },
                                    { id: 'video', label: 'فيديو ودرون' },
                                ].map((tab) => (
                                    <Button
                                        key={tab.id}
                                        size="sm"
                                        rounded="full"
                                        px={4}
                                        bg={portfolioFilter === tab.id ? BRAND.amber : 'transparent'}
                                        color={portfolioFilter === tab.id ? BRAND.obsidian : 'whiteAlpha.700'}
                                        fontWeight="700"
                                        _hover={{ color: portfolioFilter === tab.id ? BRAND.obsidian : 'white' }}
                                        onClick={() => setPortfolioFilter(tab.id)}
                                    >
                                        {tab.label}
                                    </Button>
                                ))}
                            </HStack>

                            <HStack spacing={2}>
                                <IconButton
                                    aria-label="السابق"
                                    icon={<Iconify icon="mdi:chevron-right" width="22" height="22" />}
                                    onClick={scrollPrev}
                                    rounded="full"
                                    size="md"
                                    bg="whiteAlpha.100"
                                    color="white"
                                    _hover={{ bg: BRAND.amber, color: BRAND.obsidian }}
                                />
                                <IconButton
                                    aria-label="التالي"
                                    icon={<Iconify icon="mdi:chevron-left" width="22" height="22" />}
                                    onClick={scrollNext}
                                    rounded="full"
                                    size="md"
                                    bg="whiteAlpha.100"
                                    color="white"
                                    _hover={{ bg: BRAND.amber, color: BRAND.obsidian }}
                                />
                            </HStack>
                        </Flex>
                    </Flex>

                    {/* Embla Viewport */}
                    <Box overflow="hidden" ref={emblaRef} cursor="grab" _active={{ cursor: 'grabbing' }}>
                        <Flex gap={5}>
                            {combinedItems.map((item, index) => {
                                const isVideo = Boolean(item.video_url);
                                return (
                                    <Box
                                        key={`${item.id}-${index}`}
                                        flex={{ base: '0 0 82%', sm: '0 0 46%', lg: '0 0 31%' }}
                                        minW={0}
                                        position="relative"
                                        borderRadius="2xl"
                                        overflow="hidden"
                                        bg={BRAND.obsidian}
                                        border="1px solid"
                                        borderColor="whiteAlpha.100"
                                        role="group"
                                        cursor="pointer"
                                        onClick={() => handleItemClick(item)}
                                    >
                                        <Box position="relative" aspectRatio="4/3" overflow="hidden">
                                            <Image
                                                src={item.image_url}
                                                alt={item.title}
                                                w="full"
                                                h="full"
                                                objectFit="cover"
                                                transition="transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)"
                                                _groupHover={{ transform: 'scale(1.07)' }}
                                                draggable={false}
                                            />
                                            <Box
                                                position="absolute"
                                                inset="0"
                                                bgGradient="linear(to-t, rgba(18,16,17,0.92) 0%, rgba(18,16,17,0.2) 55%, transparent 100%)"
                                            />

                                            {/* Top Frame Number & Type Badge */}
                                            <Flex position="absolute" top={3} left={3} right={3} justify="space-between" align="center" dir="ltr">
                                                <Badge
                                                    bg="rgba(18,16,17,0.75)"
                                                    backdropFilter="blur(8px)"
                                                    color={isVideo ? BRAND.emerald : BRAND.amber}
                                                    fontFamily={BRAND.monoFont}
                                                    fontSize="10px"
                                                    px={2.5}
                                                    py={1}
                                                    borderRadius="md"
                                                >
                                                    {isVideo ? '▶ VIDEO' : '◉ PHOTO'}
                                                </Badge>
                                                <Text fontFamily={BRAND.monoFont} fontSize="10px" color="whiteAlpha.700" bg="rgba(18,16,17,0.6)" px={2} py={0.5} borderRadius="sm">
                                                    FRM_{String(index + 1).padStart(2, '0')}
                                                </Text>
                                            </Flex>

                                            {/* Center Play / Zoom Indicator */}
                                            <Flex
                                                position="absolute"
                                                top="50%"
                                                left="50%"
                                                transform="translate(-50%, -50%)"
                                                w="52px"
                                                h="52px"
                                                borderRadius="full"
                                                bg={isVideo ? 'rgba(16, 185, 129, 0.9)' : 'rgba(255, 255, 255, 0.2)'}
                                                backdropFilter="blur(8px)"
                                                border="1px solid rgba(255,255,255,0.4)"
                                                align="center"
                                                justify="center"
                                                color="white"
                                                opacity={isVideo ? 1 : 0}
                                                _groupHover={{ opacity: 1, transform: 'translate(-50%, -50%) scale(1.1)' }}
                                                transition="all 0.3s ease"
                                            >
                                                <Iconify icon={isVideo ? 'solar:play-bold' : 'mdi:magnify-plus-outline'} width="24" height="24" />
                                            </Flex>

                                            {/* Bottom Caption */}
                                            <VStack position="absolute" bottom={3} right={4} left={4} align="flex-start" spacing={0.5}>
                                                <Text fontSize="md" fontWeight="800" color="white" noOfLines={1}>
                                                    {item.title}
                                                </Text>
                                                <Text fontFamily={BRAND.monoFont} fontSize="10px" color="whiteAlpha.700" dir="ltr">
                                                    {item.meta}
                                                </Text>
                                            </VStack>
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Flex>
                    </Box>

                    {/* Bottom Quick Links to Full Galleries */}
                    <Flex
                        mt={8}
                        pt={6}
                        borderTop="1px solid"
                        borderColor="whiteAlpha.100"
                        justify="space-between"
                        align="center"
                        flexWrap="wrap"
                        gap={4}
                    >
                        <Text fontSize="xs" color="whiteAlpha.600">
                            اسحب الشريط يميناً أو يساراً لاستعراض اللقطات أو اضغط على أي عمل للمعاينة الكاملة
                        </Text>
                        <HStack spacing={4}>
                            <Button
                                as={RouterLink}
                                to="/all-photos"
                                size="sm"
                                variant="ghost"
                                color={BRAND.amber}
                                _hover={{ bg: 'whiteAlpha.100' }}
                                leftIcon={<Iconify icon="mdi:image-multiple-outline" width="16" height="16" />}
                            >
                                كل الصور
                            </Button>
                            <Button
                                as={RouterLink}
                                to="/all-videos"
                                size="sm"
                                variant="ghost"
                                color={BRAND.emerald}
                                _hover={{ bg: 'whiteAlpha.100' }}
                                leftIcon={<Iconify icon="mdi:movie-roll" width="16" height="16" />}
                            >
                                كل الفيديوهات
                            </Button>
                        </HStack>
                    </Flex>
                </Box>
            </Container>

            {/* Full-Screen Photo Inspection Lightbox Modal */}
            <Modal isOpen={isOpen} onClose={onClose} size="4xl" isCentered>
                <ModalOverlay bg="rgba(12, 10, 11, 0.92)" backdropFilter="blur(14px)" />
                <ModalContent bg="transparent" boxShadow="none" mx={4}>
                    <ModalBody p={0} position="relative">
                        <IconButton
                            aria-label="إغلاق"
                            icon={<Iconify icon="mdi:close" width="26" height="26" />}
                            position="absolute"
                            top={3}
                            left={3}
                            zIndex={10}
                            rounded="full"
                            bg="blackAlpha.700"
                            color="white"
                            _hover={{ bg: BRAND.amber, color: BRAND.obsidian }}
                            onClick={onClose}
                        />
                        {selectedLightboxItem && (
                            <Box
                                borderRadius="2xl"
                                overflow="hidden"
                                border="1px solid"
                                borderColor="whiteAlpha.200"
                                bg={BRAND.obsidian}
                            >
                                <Image
                                    src={selectedLightboxItem.image_url}
                                    alt={selectedLightboxItem.title}
                                    maxH="80vh"
                                    w="full"
                                    objectFit="contain"
                                    bg="black"
                                />
                                <Flex p={4} justify="space-between" align="center" bg={BRAND.charcoal}>
                                    <Text fontWeight="700" color="white">{selectedLightboxItem.title}</Text>
                                    <Text fontFamily={BRAND.monoFont} fontSize="xs" color={BRAND.amber}>
                                        {selectedLightboxItem.meta}
                                    </Text>
                                </Flex>
                            </Box>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </Box>
    );
};

// ============================================================================
// 5. ABOUT THE PHOTOGRAPHER SECTION (EDITORIAL GALLERY + COLOR GRADING LENS)
// ============================================================================
const COLOR_GRADES = [
    { id: 'cinema', label: 'CINEMA GRADE', labelAr: 'تلوين سينمائي', filter: 'contrast(106%) saturate(108%)' },
    { id: 'raw', label: 'MONO RAW', labelAr: 'أبيض وأسود كلاسيكي', filter: 'grayscale(100%) contrast(120%)' },
    { id: 'warm', label: 'GOLDEN HOUR', labelAr: 'إضاءة دافئة', filter: 'sepia(22%) contrast(108%) brightness(103%)' },
];

const CREATIVE_PILLARS = [
    {
        icon: 'mdi:lightbulb-fluorescent-tube-outline',
        title: 'هندسة الإضاءة السينمائية',
        desc: 'تشكيل الضوء والظل لإبراز العمق والملمس في كل كادر سواء في الاستوديو أو الميدان.',
    },
    {
        icon: 'mdi:aspect-ratio',
        title: 'دقة التكوين والزوايا',
        desc: 'اختيار العدسة والزاوية المثالية التي تمنح الموضوع هيبته وتوجه عين المشاهد تلقائياً.',
    },
    {
        icon: 'mdi:palette-swatch-outline',
        title: 'المعالجة اللونية والسرد',
        desc: 'تلوين احترافي (Color Grading) يمنح الصور والأفلام هوية بصرية متفردة تعكس روح العلامة.',
    },
];

const AboutPhotographerSection = () => {
    const [selectedGrade, setSelectedGrade] = useState(COLOR_GRADES[0]);
    const sectionRef = useRef(null);

    return (
        <Box
            id="about"
            ref={sectionRef}
            bg={BRAND.alabaster}
            color={BRAND.obsidian}
            py={{ base: 20, md: 32 }}
            position="relative"
            overflow="hidden"
        >
            <Container maxW="1400px">
                <Grid templateColumns={{ base: '1fr', lg: 'repeat(12, 1fr)' }} gap={{ base: 12, lg: 16 }} alignItems="center">
                    {/* Right Column (in RTL): Editorial Story & Philosophy */}
                    <GridItem colSpan={{ base: 12, lg: 6 }} order={{ base: 2, lg: 1 }}>
                        <VStack align="flex-start" spacing={6}>
                            <HStack spacing={2}>
                                <Box w="8px" h="8px" borderRadius="full" bg={BRAND.obsidian} />
                                <Text fontFamily={BRAND.monoFont} fontSize="xs" color={BRAND.graphite} fontWeight="700" letterSpacing="2px">
                                    BEHIND THE LENS // عن المصور
                                </Text>
                            </HStack>

                            <Heading
                                fontSize={{ base: '3xl', md: '5xl', lg: '6xl' }}
                                fontWeight="900"
                                lineHeight="1.2"
                                fontFamily={BRAND.arabicFont}
                                color={BRAND.obsidian}
                            >
                                رحلة الإبداع <br />
                                <Box as="span" color={BRAND.amber}>ورؤية العدسة</Box>
                            </Heading>

                            <Text fontSize={{ base: 'lg', md: 'xl' }} color="gray.700" lineHeight="1.9" fontWeight="500">
                                كل مشروع يبدأ بقصة، وأؤمن بأن الكاميرا ليست مجرد أداة للتسجيل، بل هي عدسة تعيد صياغة اللحظات العابرة لتصبح ذاكرة بصرية خالدة.
                            </Text>

                            <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.600" lineHeight="1.9" fontWeight="400">
                                على مدار أكثر من 9 سنوات من الخبرة في التصوير الفوتوغرافي والإنتاج السينمائي، تشرفت بتوثيق وإخراج مئات المشاريع للوزارات والهيئات الكبرى والشركات والأفراد، مع التزام تام بأعلى معايير الدقة والإضاءة والتكوين.
                            </Text>

                            {/* 3 Creative Pillars */}
                            <VStack spacing={4} w="full" pt={2}>
                                {CREATIVE_PILLARS.map((item, idx) => (
                                    <HStack
                                        key={idx}
                                        w="full"
                                        p={4}
                                        bg="white"
                                        border="1px solid"
                                        borderColor={BRAND.hairlineLight}
                                        borderRadius="2xl"
                                        spacing={4}
                                        boxShadow="0 8px 25px rgba(0,0,0,0.03)"
                                        _hover={{ borderColor: BRAND.amber, transform: 'translateX(-4px)' }}
                                        transition="all 0.3s ease"
                                    >
                                        <Flex
                                            w="46px"
                                            h="46px"
                                            borderRadius="xl"
                                            bg={BRAND.obsidian}
                                            color={BRAND.amber}
                                            align="center"
                                            justify="center"
                                            flexShrink={0}
                                        >
                                            <Iconify icon={item.icon} width="24" height="24" />
                                        </Flex>
                                        <VStack align="flex-start" spacing={0.5}>
                                            <Text fontWeight="800" fontSize="md" color={BRAND.obsidian}>
                                                {item.title}
                                            </Text>
                                            <Text fontSize="sm" color="gray.600" lineHeight="1.6">
                                                {item.desc}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                ))}
                            </VStack>

                            {/* Signature Brand Lockup */}
                            <Flex
                                pt={4}
                                w="full"
                                justify="space-between"
                                align="center"
                                borderTop="1px solid"
                                borderColor={BRAND.hairlineLight}
                            >
                                <Image src={name_logo} alt="Zain Signature" h="38px" objectFit="contain" opacity={0.85} />
                                <Text fontFamily={BRAND.monoFont} fontSize="xs" color="gray.500">
                                    ZAIN ALABDIN • VISUAL DIRECTOR
                                </Text>
                            </Flex>
                        </VStack>
                    </GridItem>

                    {/* Left Column (in RTL): 3D Viewfinder Portrait + Interactive Color Grading Switcher */}
                    <GridItem colSpan={{ base: 12, lg: 6 }} order={{ base: 1, lg: 2 }}>
                        <VStack spacing={4}>
                            <Tilt
                                tiltMaxAngleX={7}
                                tiltMaxAngleY={7}
                                glareEnable={true}
                                glareMaxOpacity={0.15}
                                glareColor="#FFFFFF"
                                glarePosition="all"
                                glareBorderRadius="24px"
                            >
                                <Box
                                    position="relative"
                                    borderRadius="3xl"
                                    overflow="hidden"
                                    bg={BRAND.obsidian}
                                    p={{ base: 3, md: 4 }}
                                    boxShadow="0 30px 80px rgba(18, 16, 17, 0.18)"
                                >
                                    <Box
                                        position="relative"
                                        borderRadius="2xl"
                                        overflow="hidden"
                                        h={{ base: '420px', sm: '500px', md: '560px' }}
                                    >
                                        <Image
                                            src={me}
                                            alt="المصور زين العابدين"
                                            w="full"
                                            h="full"
                                            objectFit="cover"
                                            filter={selectedGrade.filter}
                                            transition="filter 0.5s ease"
                                        />

                                        {/* Viewfinder Overlay HUD inside Portrait */}
                                        <ViewfinderCorners color="rgba(255,255,255,0.6)" size="18px" offset="16px" thickness="2px" />

                                        {/* Center Autofocus Reticle */}
                                        <Box
                                            position="absolute"
                                            top="42%"
                                            left="50%"
                                            transform="translate(-50%, -50%)"
                                            w="64px"
                                            h="64px"
                                            border="1px dashed rgba(255,255,255,0.45)"
                                            borderRadius="full"
                                            pointerEvents="none"
                                            display="flex"
                                            alignItems="center"
                                            justifyContent="center"
                                        >
                                            <Box w="6px" h="6px" borderRadius="full" bg={BRAND.emerald} boxShadow={`0 0 10px ${BRAND.emerald}`} />
                                        </Box>

                                        {/* Bottom Image Telemetry Bar */}
                                        <Flex
                                            position="absolute"
                                            bottom={3}
                                            left={3}
                                            right={3}
                                            bg="rgba(18, 16, 17, 0.82)"
                                            backdropFilter="blur(10px)"
                                            px={4}
                                            py={2.5}
                                            borderRadius="xl"
                                            justify="space-between"
                                            align="center"
                                            color="white"
                                            dir="ltr"
                                        >
                                            <HStack spacing={2}>
                                                <Box w="7px" h="7px" borderRadius="full" bg={BRAND.emerald} />
                                                <Text fontFamily={BRAND.monoFont} fontSize="11px" fontWeight="700">
                                                    PROFILE // ZAIN
                                                </Text>
                                            </HStack>
                                            <Badge bg="whiteAlpha.200" color={BRAND.amber} fontFamily={BRAND.monoFont} fontSize="10px">
                                                {selectedGrade.label}
                                            </Badge>
                                        </Flex>
                                    </Box>
                                </Box>
                            </Tilt>

                            {/* Interactive Color-Grading Lens Filter Switcher */}
                            <HStack
                                bg="white"
                                p={1.5}
                                borderRadius="full"
                                border="1px solid"
                                borderColor={BRAND.hairlineLight}
                                boxShadow="0 10px 25px rgba(0,0,0,0.05)"
                                spacing={1.5}
                                flexWrap="wrap"
                                justify="center"
                            >
                                <Text fontSize="xs" fontWeight="700" color="gray.500" px={2}>
                                    جرّب معالجة العدسة:
                                </Text>
                                {COLOR_GRADES.map((grade) => {
                                    const isActive = selectedGrade.id === grade.id;
                                    return (
                                        <Button
                                            key={grade.id}
                                            size="xs"
                                            rounded="full"
                                            px={3.5}
                                            py={4}
                                            bg={isActive ? BRAND.obsidian : 'transparent'}
                                            color={isActive ? BRAND.amber : 'gray.600'}
                                            fontWeight="700"
                                            onClick={() => setSelectedGrade(grade)}
                                            _hover={{ bg: isActive ? BRAND.obsidian : 'gray.100' }}
                                        >
                                            {grade.labelAr}
                                        </Button>
                                    );
                                })}
                            </HStack>
                        </VStack>
                    </GridItem>
                </Grid>
            </Container>
        </Box>
    );
};

// ============================================================================
// 6. PARTNERS & CLIENTS SECTION (RESTORED logos.png + EMBLA AUTO-SCROLL TICKER)
// ============================================================================
const CLIENT_SECTORS = [
    { name: 'وزارة الثقافة', tag: 'MINISTRY OF CULTURE', icon: 'mdi:bank-outline' },
    { name: 'وزارة الداخلية', tag: 'MINISTRY OF INTERIOR', icon: 'mdi:shield-crown-outline' },
    { name: 'صندوق الاستثمارات العامة', tag: 'PIF', icon: 'mdi:chart-donut-variant' },
    { name: 'كأس العالم للرياضات الإلكترونية', tag: 'ESPORTS WORLD CUP', icon: 'mdi:trophy-outline' },
    { name: 'مطار الملك سلمان الدولي', tag: 'KING SALMAN INTL AIRPORT', icon: 'mdi:airplane-takeoff' },
    { name: 'الشركة السعودية للصناعات العسكرية', tag: 'SAMI', icon: 'mdi:radar' },
    { name: 'وزارة البيئة والمياه والزراعة', tag: 'MEWA', icon: 'mdi:leaf-circle-outline' },
    { name: 'وزارة النقل والخدمات اللوجستية', tag: 'MOTLS', icon: 'mdi:transit-connection-variant' },
    { name: 'هيئة الزكاة والضريبة والجمارك', tag: 'ZATCA', icon: 'mdi:domain' },
    { name: 'الهيئة العامة للموانئ', tag: 'MAWANI', icon: 'mdi:ferry' },
    { name: 'برنامج سند محمد بن سلمان', tag: 'SNAD', icon: 'mdi:hand-heart-outline' },
    { name: 'تجمع مطارات الثاني', tag: 'CLUSTER 2', icon: 'mdi:airport' },
];

const PartnersShowcaseSection = () => {
    const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });

    // Embla Auto-Scroll continuous sector ribbon (touch-draggable on mobile & desktop)
    const [emblaTickerRef] = useEmblaCarousel(
        {
            loop: true,
            direction: 'rtl',
            dragFree: true,
        },
        [AutoScroll({ playOnInit: true, speed: 1.1, stopOnInteraction: false, stopOnMouseEnter: true })]
    );

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setSpotlightPos({ x, y });
    };

    return (
        <Box
            id="partners"
            bg={BRAND.obsidian}
            color="white"
            py={{ base: 20, md: 28 }}
            borderTop="1px solid"
            borderColor={BRAND.hairlineDark}
            position="relative"
            overflow="hidden"
        >
            <Container maxW="1400px">
                {/* Header */}
                <VStack spacing={3} textAlign="center" mb={{ base: 10, md: 14 }}>
                    <HStack spacing={2}>
                        <Box w="8px" h="8px" borderRadius="full" bg={BRAND.amber} />
                        <Text fontFamily={BRAND.monoFont} fontSize="xs" color={BRAND.amber} letterSpacing="2px">
                            TRUSTED BY LEADERS // شركاء النجاح
                        </Text>
                    </HStack>
                    <Heading fontSize={{ base: '3xl', md: '5xl' }} fontWeight="900" fontFamily={BRAND.arabicFont}>
                        جهات وطنية وشركات نفتخر بثقتها
                    </Heading>
                    <Text fontSize={{ base: 'sm', md: 'md' }} color="whiteAlpha.600" maxW="580px">
                        شرفنا بتوثيق وتصوير أبرز المشاريع والفعاليات لعدد من أهم الوزارات والهيئات والشركات الرائدة في المملكة.
                    </Text>
                </VStack>

                {/* Continuous Embla Auto-Scroll Sector Pills (Great readability on mobile & desktop) */}
                <Box
                    ref={emblaTickerRef}
                    overflow="hidden"
                    mb={{ base: 8, md: 10 }}
                    py={2}
                    cursor="grab"
                    _active={{ cursor: 'grabbing' }}
                >
                    <Flex gap={4}>
                        {CLIENT_SECTORS.map((client, idx) => (
                            <HStack
                                key={idx}
                                flex="0 0 auto"
                                px={5}
                                py={3}
                                bg={BRAND.charcoal}
                                border="1px solid"
                                borderColor={BRAND.hairlineDark}
                                borderRadius="full"
                                spacing={3}
                                _hover={{ borderColor: BRAND.amber }}
                                transition="border-color 0.3s"
                            >
                                <Iconify icon={client.icon} width="18" height="18" color={BRAND.amber} />
                                <Text fontSize="sm" fontWeight="700" color="white" whiteSpace="nowrap">
                                    {client.name}
                                </Text>
                                <Text fontFamily={BRAND.monoFont} fontSize="10px" color="whiteAlpha.500" whiteSpace="nowrap">
                                    {client.tag}
                                </Text>
                            </HStack>
                        ))}
                    </Flex>
                </Box>

                {/* Interactive Spotlight Partner Logos Wall (logos.png)
                    On Desktop: Full interactive spotlight wall.
                    On Mobile: Horizontally scrollable panoramic stage with large legible logos + hint! */}
                <Box
                    onMouseMove={handleMouseMove}
                    position="relative"
                    bg={BRAND.charcoal}
                    border="1px solid"
                    borderColor={BRAND.hairlineDark}
                    borderRadius="3xl"
                    p={{ base: 5, sm: 8, md: 12 }}
                    overflow="hidden"
                >
                    <ViewfinderCorners color="rgba(217, 167, 74, 0.35)" size="16px" offset="14px" />

                    {/* Mouse-Following Optical Spotlight Glow */}
                    <Box
                        position="absolute"
                        inset="0"
                        pointerEvents="none"
                        background={`radial-gradient(600px circle at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(217, 167, 74, 0.14), transparent 45%)`}
                    />

                    {/* Scrollable panoramic container on mobile so logos.png is big & crystal-clear, full-width on desktop */}
                    <Box
                        overflowX={{ base: 'auto', lg: 'visible' }}
                        pb={{ base: 3, lg: 0 }}
                        css={{
                            '&::-webkit-scrollbar': { height: '5px' },
                            '&::-webkit-scrollbar-track': { background: 'rgba(255,255,255,0.05)', borderRadius: '10px' },
                            '&::-webkit-scrollbar-thumb': { background: '#D9A74A', borderRadius: '10px' },
                        }}
                    >
                        <Box minW={{ base: '680px', lg: '100%' }}>
                            <Image
                                src={logos}
                                alt="شركاء النجاح وعملاء زين العابدين"
                                w="full"
                                h="auto"
                                objectFit="contain"
                                opacity={0.92}
                                transition="all 0.4s ease"
                                _hover={{ opacity: 1, filter: 'drop-shadow(0 0 18px rgba(255,255,255,0.18))' }}
                                draggable={false}
                            />
                        </Box>
                    </Box>

                    {/* Mobile Swipe Hint */}
                    <HStack
                        display={{ base: 'flex', lg: 'none' }}
                        justify="center"
                        mt={3}
                        spacing={2}
                        color="whiteAlpha.600"
                    >
                        <Iconify icon="mdi:gesture-swipe-horizontal" width="16" height="16" color={BRAND.amber} />
                        <Text fontSize="xs">اسحب اللوحة أفقياً لاستعراض جميع الشعارات بوضوح</Text>
                    </HStack>
                </Box>
            </Container>
        </Box>
    );
};

// ============================================================================
// 7. CONTACT & VIP BANK PASS SECTION (SMART WHATSAPP LAUNCHER + 1-CLICK IBAN)
// ============================================================================
const PROJECT_TYPES = [
    { id: 'photo', label: 'جلسة تصوير فوتوغرافي', icon: 'mdi:camera-iris' },
    { id: 'video', label: 'إنتاج فيديو / إعلان سينمائي', icon: 'mdi:movie-open-outline' },
    { id: 'drone', label: 'تصوير جوي بالدرون', icon: 'mdi:quadcopter' },
    { id: 'event', label: 'تغطية مؤتمر أو فعالية', icon: 'mdi:calendar-star' },
];

const SmartContactSection = () => {
    const [selectedType, setSelectedType] = useState(PROJECT_TYPES[0]);
    const [copiedField, setCopiedField] = useState(null); // 'iban' | 'name' | null
    const toast = useToast();

    const IBAN_NUMBER = 'SA24 2000 0000 9999 8888 7777';
    const BENEFICIARY_NAME = 'زين العابدين';
    const WHATSAPP_NUMBER = '966554043696';

    const handleCopy = (text, field, label) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text.replace(/\s+/g, ' ').trim());
        }
        setCopiedField(field);
        toast({
            title: `تم نسخ ${label} بنجاح`,
            description: text,
            status: 'success',
            duration: 2500,
            isClosable: true,
            position: 'top',
        });
        setTimeout(() => setCopiedField(null), 2500);
    };

    const handleLaunchWhatsApp = () => {
        const message = encodeURIComponent(
            `أهلاً بك أستاذ زين، أتواصل معك من خلال موقعك الإلكتروني بخصوص: (${selectedType.label}).`
        );
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener,noreferrer');
    };

    return (
        <Box
            id="contact"
            bg={BRAND.alabaster}
            color={BRAND.obsidian}
            py={{ base: 20, md: 32 }}
            position="relative"
        >
            <Container maxW="1300px">
                {/* Section Header */}
                <VStack spacing={3} textAlign="center" mb={{ base: 12, md: 16 }}>
                    <HStack spacing={2}>
                        <Box w="8px" h="8px" borderRadius="full" bg={BRAND.emerald} />
                        <Text fontFamily={BRAND.monoFont} fontSize="xs" color={BRAND.graphite} fontWeight="700" letterSpacing="2px">
                            START YOUR PROJECT // تواصل وحجز
                        </Text>
                    </HStack>
                    <Heading fontSize={{ base: '4xl', md: '6xl' }} fontWeight="900" fontFamily={BRAND.arabicFont}>
                        لنبدأ مشروعك القادم
                    </Heading>
                    <Text fontSize={{ base: 'md', md: 'xl' }} color="gray.600" maxW="540px">
                        اختر نوع مشروعك وتواصل مباشرة عبر واتساب، أو استخدم البطاقة البنكية الذكية لنسخ بيانات التحويل بضغطة واحدة.
                    </Text>
                </VStack>

                <Grid templateColumns={{ base: '1fr', lg: 'repeat(12, 1fr)' }} gap={{ base: 8, lg: 10 }} alignItems="stretch">
                    {/* Card 1: Smart WhatsApp Project Configurator (7 Columns) */}
                    <GridItem colSpan={{ base: 12, lg: 7 }}>
                        <Box
                            bg={BRAND.obsidian}
                            color="white"
                            borderRadius="3xl"
                            p={{ base: 6, sm: 8, md: 10 }}
                            h="full"
                            position="relative"
                            overflow="hidden"
                            boxShadow="0 25px 70px rgba(18, 16, 17, 0.16)"
                            display="flex"
                            flexDirection="column"
                            justifyContent="space-between"
                        >
                            <ViewfinderCorners color="rgba(16, 185, 129, 0.4)" size="14px" offset="14px" />

                            <Box
                                position="absolute"
                                top="-30%"
                                left="-20%"
                                w="350px"
                                h="350px"
                                borderRadius="full"
                                bg="radial-gradient(circle, rgba(16, 185, 129, 0.16) 0%, transparent 70%)"
                                pointerEvents="none"
                            />

                            <VStack align="flex-start" spacing={6} position="relative" zIndex={1}>
                                <Flex justify="space-between" align="center" w="full">
                                    <HStack spacing={3}>
                                        <Flex
                                            w="48px"
                                            h="48px"
                                            borderRadius="2xl"
                                            bg="rgba(16, 185, 129, 0.15)"
                                            border="1px solid"
                                            borderColor={BRAND.emerald}
                                            color={BRAND.emerald}
                                            align="center"
                                            justify="center"
                                        >
                                            <Iconify icon="mdi:whatsapp" width="26" height="26" />
                                        </Flex>
                                        <VStack align="flex-start" spacing={0}>
                                            <Badge bg="whiteAlpha.100" color={BRAND.emerald} fontFamily={BRAND.monoFont} fontSize="10px">
                                                DIRECT STUDIO LINE
                                            </Badge>
                                            <Heading fontSize={{ base: 'xl', md: '2xl' }} fontWeight="800" fontFamily={BRAND.arabicFont}>
                                                حجز وتواصل مباشر عبر واتساب
                                            </Heading>
                                        </VStack>
                                    </HStack>
                                </Flex>

                                <Box w="full">
                                    <Text fontSize="sm" color="whiteAlpha.700" mb={3} fontWeight="600">
                                        1. حدد نوع الخدمة المطلوبة لتجهيز رسالتك التلقائية:
                                    </Text>
                                    <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
                                        {PROJECT_TYPES.map((type) => {
                                            const isSelected = selectedType.id === type.id;
                                            return (
                                                <HStack
                                                    key={type.id}
                                                    as="button"
                                                    type="button"
                                                    onClick={() => setSelectedType(type)}
                                                    p={3.5}
                                                    borderRadius="xl"
                                                    bg={isSelected ? 'rgba(16, 185, 129, 0.16)' : 'whiteAlpha.50'}
                                                    border="1px solid"
                                                    borderColor={isSelected ? BRAND.emerald : 'whiteAlpha.100'}
                                                    spacing={3}
                                                    textAlign="right"
                                                    transition="all 0.25s ease"
                                                    _hover={{ bg: 'whiteAlpha.100' }}
                                                >
                                                    <Iconify
                                                        icon={type.icon}
                                                        width="20"
                                                        height="20"
                                                        color={isSelected ? BRAND.emerald : 'rgba(255,255,255,0.6)'}
                                                    />
                                                    <Text fontSize="sm" fontWeight={isSelected ? '800' : '500'} color="white" flex="1">
                                                        {type.label}
                                                    </Text>
                                                    {isSelected && (
                                                        <Iconify icon="mdi:check-circle" width="18" height="18" color={BRAND.emerald} />
                                                    )}
                                                </HStack>
                                            );
                                        })}
                                    </SimpleGrid>
                                </Box>
                            </VStack>

                            <VStack spacing={4} pt={8} w="full" position="relative" zIndex={1}>
                                <Button
                                    onClick={handleLaunchWhatsApp}
                                    w="full"
                                    h={{ base: '58px', md: '64px' }}
                                    bg={BRAND.emerald}
                                    color={BRAND.obsidian}
                                    rounded="2xl"
                                    fontSize={{ base: 'md', md: 'lg' }}
                                    fontWeight="900"
                                    leftIcon={<Iconify icon="mdi:whatsapp" width="24" height="24" />}
                                    _hover={{
                                        bg: '#34D399',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 15px 35px rgba(16, 185, 129, 0.35)',
                                    }}
                                    transition="all 0.3s ease"
                                >
                                    بدء المحادثة الفورية (+966 55 404 3696)
                                </Button>
                                <Text fontSize="xs" color="whiteAlpha.500" textAlign="center">
                                    استجابة سريعة لتنسيق المواعيد وعروض الأسعار للأفراد والشركات
                                </Text>
                            </VStack>
                        </Box>
                    </GridItem>

                    {/* Card 2: Metallic 3D VIP Bank Transfer Card with 1-Click Copy (5 Columns) */}
                    <GridItem colSpan={{ base: 12, lg: 5 }}>
                        <Tilt
                            tiltMaxAngleX={8}
                            tiltMaxAngleY={8}
                            glareEnable={true}
                            glareMaxOpacity={0.18}
                            glareColor="#D9A74A"
                            glarePosition="all"
                            glareBorderRadius="24px"
                            style={{ height: '100%' }}
                        >
                            <Box
                                bgGradient={`linear(135deg, ${BRAND.charcoal} 0%, #262223 50%, ${BRAND.obsidian} 100%)`}
                                color="white"
                                borderRadius="3xl"
                                p={{ base: 6, sm: 8, md: 9 }}
                                h="full"
                                border="1px solid"
                                borderColor="rgba(217, 167, 74, 0.35)"
                                position="relative"
                                overflow="hidden"
                                boxShadow="0 25px 70px rgba(18, 16, 17, 0.16)"
                                display="flex"
                                flexDirection="column"
                                justifyContent="space-between"
                            >
                                {/* Watermark Lens Logo in Card Corner */}
                                <Image
                                    src={logo}
                                    alt="Zain Watermark"
                                    position="absolute"
                                    bottom="-40px"
                                    left="-40px"
                                    w="220px"
                                    h="220px"
                                    filter="brightness(0) invert(1)"
                                    opacity={0.04}
                                    pointerEvents="none"
                                />

                                {/* Card Top Header */}
                                <Flex justify="space-between" align="center" mb={6}>
                                    <HStack spacing={3}>
                                        <Flex
                                            w="44px"
                                            h="44px"
                                            borderRadius="xl"
                                            bg={BRAND.amberSoft}
                                            color={BRAND.amber}
                                            align="center"
                                            justify="center"
                                            border="1px solid"
                                            borderColor="rgba(217, 167, 74, 0.4)"
                                        >
                                            <Iconify icon="mdi:bank-outline" width="22" height="22" />
                                        </Flex>
                                        <VStack align="flex-start" spacing={0}>
                                            <Text fontFamily={BRAND.monoFont} fontSize="10px" color={BRAND.amber} letterSpacing="1.5px">
                                                BANK TRANSFER // التحويل البنكي
                                            </Text>
                                            <Heading fontSize="xl" fontWeight="800" fontFamily={BRAND.arabicFont}>
                                                بنك الرياض
                                            </Heading>
                                        </VStack>
                                    </HStack>
                                    <Image
                                        src={logo}
                                        alt="Zain Emblem"
                                        w="38px"
                                        h="38px"
                                        filter="brightness(0) invert(1)"
                                        opacity={0.85}
                                    />
                                </Flex>

                                {/* Beneficiary Info */}
                                <VStack align="flex-start" spacing={4} my="auto" w="full">
                                    <Box
                                        w="full"
                                        p={4}
                                        bg="whiteAlpha.50"
                                        borderRadius="xl"
                                        border="1px solid"
                                        borderColor="whiteAlpha.100"
                                    >
                                        <Flex justify="space-between" align="center">
                                            <VStack align="flex-start" spacing={0.5}>
                                                <Text fontSize="xs" color="whiteAlpha.600">اسم المستفيد</Text>
                                                <Text fontSize="lg" fontWeight="800" color="white">{BENEFICIARY_NAME}</Text>
                                            </VStack>
                                            <Tooltip label="نسخ اسم المستفيد" hasArrow placement="top">
                                                <IconButton
                                                    aria-label="نسخ اسم المستفيد"
                                                    size="sm"
                                                    rounded="lg"
                                                    bg="whiteAlpha.100"
                                                    color={copiedField === 'name' ? BRAND.emerald : 'white'}
                                                    icon={<Iconify icon={copiedField === 'name' ? 'mdi:check' : 'mdi:content-copy'} width="16" height="16" />}
                                                    onClick={() => handleCopy(BENEFICIARY_NAME, 'name', 'اسم المستفيد')}
                                                    _hover={{ bg: 'whiteAlpha.200' }}
                                                />
                                            </Tooltip>
                                        </Flex>
                                    </Box>

                                    {/* IBAN Box with 1-Click Copy */}
                                    <Box
                                        w="full"
                                        p={4}
                                        bg="rgba(217, 167, 74, 0.08)"
                                        borderRadius="xl"
                                        border="1px solid"
                                        borderColor="rgba(217, 167, 74, 0.35)"
                                    >
                                        <Flex justify="space-between" align="center" mb={1.5}>
                                            <Text fontSize="xs" color={BRAND.amber} fontWeight="700">
                                                رقم الآيبان (IBAN)
                                            </Text>
                                            <Badge bg="whiteAlpha.100" color="whiteAlpha.800" fontFamily={BRAND.monoFont} fontSize="9px">
                                                RIYAD BANK
                                            </Badge>
                                        </Flex>
                                        <Text
                                            fontFamily={BRAND.monoFont}
                                            fontSize={{ base: 'sm', sm: 'md' }}
                                            fontWeight="700"
                                            color="white"
                                            dir="ltr"
                                            letterSpacing="1px"
                                            mb={3}
                                        >
                                            {IBAN_NUMBER}
                                        </Text>
                                        <Button
                                            onClick={() => handleCopy(IBAN_NUMBER, 'iban', 'رقم الآيبان')}
                                            size="sm"
                                            w="full"
                                            rounded="lg"
                                            bg={copiedField === 'iban' ? BRAND.emerald : BRAND.amber}
                                            color={BRAND.obsidian}
                                            fontWeight="800"
                                            leftIcon={<Iconify icon={copiedField === 'iban' ? 'mdi:check-bold' : 'mdi:content-copy'} width="16" height="16" />}
                                            _hover={{ opacity: 0.92 }}
                                        >
                                            {copiedField === 'iban' ? 'تم نسخ الآيبان بنجاح ✓' : 'نسخ رقم الآيبان بضغطة واحدة'}
                                        </Button>
                                    </Box>
                                </VStack>

                                {/* Footer Note */}
                                <HStack pt={6} justify="space-between" align="center" opacity={0.7}>
                                    <Text fontSize="xs" color="whiteAlpha.700">
                                        يرجى إرسال إيصال التحويل عبر واتساب بعد الدفع
                                    </Text>
                                    <Iconify icon="mdi:shield-check-outline" width="18" height="18" color={BRAND.amber} />
                                </HStack>
                            </Box>
                        </Tilt>
                    </GridItem>
                </Grid>
            </Container>
        </Box>
    );
};

// ============================================================================
// 8. CINEMA FOOTER
// ============================================================================
const CinemaFooter = () => (
    <Box
        as="footer"
        bg={BRAND.obsidian}
        color="white"
        py={{ base: 10, md: 14 }}
        borderTop="1px solid"
        borderColor={BRAND.hairlineDark}
    >
        <Container maxW="1400px">
            <Flex
                direction={{ base: 'column', md: 'row' }}
                justify="space-between"
                align="center"
                gap={6}
            >
                <HStack spacing={4}>
                    <Image
                        src={name_logo}
                        alt="Zain Logo"
                        h="36px"
                        objectFit="contain"
                        filter="brightness(0) invert(1)"
                    />
                    <Divider orientation="vertical" h="24px" borderColor="whiteAlpha.300" />
                    <Text fontSize="xs" color="whiteAlpha.600">
                        استوديو التصوير الفوتوغرافي والإنتاج المرئي
                    </Text>
                </HStack>

                <HStack spacing={6} fontSize="sm" color="whiteAlpha.700">
                    <Link href="#home" _hover={{ color: BRAND.amber }}>الرئيسية</Link>
                    <Link href="#services" _hover={{ color: BRAND.amber }}>الخدمات والمعرض</Link>
                    <Link href="#about" _hover={{ color: BRAND.amber }}>عن المصور</Link>
                    <Link href="#partners" _hover={{ color: BRAND.amber }}>شركاء النجاح</Link>
                    <Link href="#contact" _hover={{ color: BRAND.amber }}>تواصل معنا</Link>
                </HStack>

                <Text fontFamily={BRAND.monoFont} fontSize="xs" color="whiteAlpha.500" dir="ltr">
                    © {new Date().getFullYear()} ZAIN ALABDIN. ALL RIGHTS RESERVED.
                </Text>
            </Flex>
        </Container>
    </Box>
);

// ============================================================================
// MAIN HOME SCREEN (WITH LENIS SMOOTH SCROLL & GSAP TICKER SYNC)
// ============================================================================
const Home_Argon = () => {
    // Initialize Lenis buttery smooth scrolling synced with GSAP ScrollTrigger
    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });

        lenis.on('scroll', ScrollTrigger.update);

        const updateTicker = (time) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(updateTicker);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(updateTicker);
            lenis.destroy();
        };
    }, []);

    return (
        <Box
            bg={BRAND.obsidian}
            w="full"
            overflowX="hidden"
            dir="rtl"
            fontFamily={BRAND.arabicFont}
        >
            <style>
                {`@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap');`}
            </style>

            {/* 1. HERO & SMART INTERACTIVE LENS LOGO */}
            <HeroSection />

            {/* 2. TELEMETRY STATS & MILESTONES */}
            <TelemetryStatsSection />

            {/* 3. INTERACTIVE SERVICES & LIVE PORTFOLIO FILMSTRIP */}
            <ServicesAndPortfolioSection />

            {/* 4. ABOUT THE PHOTOGRAPHER & COLOR-GRADING LENS */}
            <AboutPhotographerSection />

            {/* 5. PARTNERS & CLIENTS SHOWCASE */}
            <PartnersShowcaseSection />

            {/* 6. SMART WHATSAPP LAUNCHER & 3D BANK PASS */}
            <SmartContactSection />

            {/* 7. FOOTER */}
            <CinemaFooter />
        </Box>
    );
};

export default Home_Argon;
