import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/format';

export function useInViewOnce<T extends HTMLElement>() {
    const ref = useRef<T | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let raf1 = 0;
        let raf2 = 0;
        let triggered = false;

        const revealAfterPaint = () => {
            if (triggered) return;
            triggered = true;
            // Double rAF guarantees the browser paints the initial hidden state before transitioning
            raf1 = window.requestAnimationFrame(() => {
                raf2 = window.requestAnimationFrame(() => {
                    setVisible(true);
                });
            });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    revealAfterPaint();
                    observer.disconnect();
                }
            },
            { threshold: 0.05, rootMargin: '0px 0px -6% 0px' },
        );

        observer.observe(el);

        return () => {
            observer.disconnect();
            if (raf1) window.cancelAnimationFrame(raf1);
            if (raf2) window.cancelAnimationFrame(raf2);
        };
    }, []);

    return { ref, visible };
}

export function Reveal({
    children,
    variant = 'fadeUp',
    delay = 0,
    className,
}: {
    children: ReactNode;
    variant?: 'fadeUp' | 'fade' | 'plate';
    delay?: number;
    className?: string;
}) {
    const { ref, visible } = useInViewOnce<HTMLDivElement>();
    const variantClass = variant === 'fade' ? 'reveal-fade' : variant === 'plate' ? 'reveal-plate' : 'reveal-fade-up';

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={cn(variantClass, visible && 'is-visible', className)}
        >
            {children}
        </div>
    );
}

export function Eyebrow({
    children,
    tone = 'light',
    centered = false,
    className,
}: {
    children: ReactNode;
    tone?: 'light' | 'dark';
    centered?: boolean;
    className?: string;
}) {
    return (
        <div className={cn('inline-flex items-center gap-3', centered && 'justify-center', className)}>
            <span
                aria-hidden="true"
                className={cn('block h-px w-8', tone === 'dark' ? 'bg-white/60' : 'bg-[#191917]/60')}
            />
            <span
                className={cn(
                    'text-xs uppercase tracking-[0.2em]',
                    tone === 'dark' ? 'text-white/60' : 'text-[#191917]/60',
                )}
            >
                {children}
            </span>
        </div>
    );
}

export function Accent({ children }: { children: ReactNode }) {
    return <span className="font-serif font-normal italic">{children}</span>;
}

export function LineReveal({
    lines,
    as = 'h2',
    staggerMs = 90,
    startDelayMs = 0,
    className,
}: {
    lines: ReactNode[];
    as?: 'h1' | 'h2' | 'h3';
    staggerMs?: number;
    startDelayMs?: number;
    className?: string;
}) {
    const { ref, visible } = useInViewOnce<HTMLHeadingElement>();
    const Tag = as;

    return (
        <Tag ref={ref} className={cn(visible && 'is-visible', className)}>
            {lines.map((line, index) => (
                <span key={index} className="line-clip">
                    <span className="line-inner" style={{ transitionDelay: `${startDelayMs + index * staggerMs}ms` }}>
                        {line}
                    </span>
                </span>
            ))}
        </Tag>
    );
}

export function WordReveal({
    text,
    staggerMs = 18,
    startDelayMs = 0,
    className,
}: {
    text: string;
    staggerMs?: number;
    startDelayMs?: number;
    className?: string;
}) {
    const { ref, visible } = useInViewOnce<HTMLParagraphElement>();
    const words = text.split(' ');

    return (
        <p ref={ref} className={cn(visible && 'is-visible', className)}>
            {words.map((word, idx) => (
                <span key={idx} className="inline-block">
                    <span className="word-inner" style={{ transitionDelay: `${startDelayMs + idx * staggerMs}ms` }}>
                        {word}
                    </span>
                    {idx < words.length - 1 ? '\u00A0' : ''}
                </span>
            ))}
        </p>
    );
}

export function SectionHeading({
    eyebrow,
    lines,
    tone = 'light',
    centered = false,
    className,
}: {
    eyebrow?: string;
    lines: ReactNode[];
    tone?: 'light' | 'dark';
    centered?: boolean;
    className?: string;
}) {
    return (
        <div className={cn(centered && 'text-center', className)}>
            {eyebrow && (
                <Reveal variant="fade" className="mb-6">
                    <Eyebrow tone={tone} centered={centered}>
                        {eyebrow}
                    </Eyebrow>
                </Reveal>
            )}
            <LineReveal
                as="h2"
                lines={lines}
                className={cn(
                    'max-w-[18ch] font-serif text-4xl sm:text-5xl lg:text-7xl',
                    centered && 'mx-auto',
                    tone === 'dark' ? 'text-white' : 'text-[#191917]',
                )}
            />
        </div>
    );
}

export function CtaButton({
    children,
    href,
    tone = 'light',
    variant = 'solid',
    external = false,
    onClick,
    type = 'button',
    disabled = false,
    className,
}: {
    children: ReactNode;
    href?: string;
    tone?: 'light' | 'dark';
    variant?: 'solid' | 'ghost';
    external?: boolean;
    onClick?: () => void;
    type?: 'button' | 'submit';
    disabled?: boolean;
    className?: string;
}) {
    const styles = cn(
        'cta-btn inline-flex items-center justify-center gap-3 px-8 py-4 text-sm font-medium uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-45',
        tone === 'light' && variant === 'solid' && 'bg-[#191917] text-white hover:bg-[#191917]/90',
        tone === 'light' &&
            variant === 'ghost' &&
            'border border-dashed border-[#191917]/25 bg-transparent text-[#191917] hover:border-[#191917] hover:bg-[#191917] hover:text-white',
        tone === 'dark' && variant === 'solid' && 'bg-white text-[#191917] hover:bg-white/90',
        tone === 'dark' &&
            variant === 'ghost' &&
            'border border-dashed border-white/25 bg-transparent text-white hover:border-white hover:bg-white hover:text-[#191917]',
        className,
    );

    const content = (
        <>
            <span>{children}</span>
            <span aria-hidden="true" className="cta-arrow">
                →
            </span>
        </>
    );

    if (href) {
        if (href.startsWith('#') || external) {
            return (
                <a
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noreferrer noopener' : undefined}
                    className={styles}
                >
                    {content}
                </a>
            );
        }
        return (
            <Link href={href} className={styles}>
                {content}
            </Link>
        );
    }

    return (
        <button type={type} onClick={onClick} disabled={disabled} className={styles}>
            {content}
        </button>
    );
}

export function ParallaxPlate({
    src,
    alt,
    ratio = '3/2',
    scrub = false,
    className,
}: {
    src: string;
    alt: string;
    ratio?: '3/2' | '3/4';
    scrub?: boolean;
    className?: string;
}) {
    const boxRef = useRef<HTMLDivElement | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);

    useEffect(() => {
        if (!scrub) return;
        const box = boxRef.current;
        const img = imgRef.current;
        if (!box || !img) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            if (window.innerWidth < 768) {
                img.style.transform = 'scale(1.02)';
                return;
            }
            const rect = box.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            const total = vh + rect.height;
            const progress = Math.min(1, Math.max(0, (vh - rect.top) / total));
            const offsetRem = 2.4 - progress * 4.8; // +2.4rem -> -2.4rem
            img.style.transform = `translate3d(0, ${offsetRem.toFixed(3)}rem, 0) scale(1.1)`;
        };

        const onScroll = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('lenis:scroll', onScroll);
        window.addEventListener('resize', onScroll, { passive: true });
        return () => {
            if (frame) window.cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('lenis:scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [scrub]);

    return (
        <div
            ref={boxRef}
            className={cn(
                'relative w-full overflow-hidden bg-[#f3f3f3]',
                ratio === '3/4' ? 'aspect-[3/4]' : 'aspect-[3/2]',
                className,
            )}
        >
            <img
                ref={imgRef}
                src={src}
                alt={alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover will-change-transform"
            />
        </div>
    );
}

export function FaqAccordionItem({
    id,
    question,
    answer,
    delay = 0,
}: {
    id: string;
    question: string;
    answer: string;
    delay?: number;
}) {
    const [open, setOpen] = useState(false);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        const node = contentRef.current;
        if (!node) return;
        const measure = () => setHeight(node.scrollHeight);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [answer]);

    return (
        <Reveal variant="fade" delay={delay} className="rule-dashed">
            <h3>
                <button
                    id={`faq-btn-${id}`}
                    type="button"
                    aria-expanded={open}
                    aria-controls={`faq-panel-${id}`}
                    onClick={() => setOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-8 py-8 text-left"
                >
                    <span className="font-sans text-xl font-medium text-[#191917] lg:text-2xl">{question}</span>
                    <span
                        aria-hidden="true"
                        style={{
                            transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
                            transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className="shrink-0 font-sans text-2xl leading-none text-[#191917]"
                    >
                        +
                    </span>
                </button>
            </h3>
            <div
                id={`faq-panel-${id}`}
                role="region"
                aria-labelledby={`faq-btn-${id}`}
                style={{
                    height: open ? `${height}px` : '0px',
                    opacity: open ? 1 : 0,
                    transition:
                        'height 550ms cubic-bezier(0.16, 1, 0.3, 1), opacity 550ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="overflow-hidden"
            >
                <div ref={contentRef} className="pb-10">
                    <p className="max-w-[60ch] text-lg leading-relaxed text-[#191917]/60">{answer}</p>
                </div>
            </div>
        </Reveal>
    );
}
