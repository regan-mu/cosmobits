'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { SERVICE_LINKS } from '@/content/services';
import { CONTACT, whatsappUrl } from '@/lib/contact';
import { FLAGS } from '@/lib/flags';
import BookingLink from './BookingLink';

type NavItem = { label: string; href: string; id: string; children?: { name: string; href: string }[] };

// Spec 9.0: Services (menu) · About · Contact; Blog joins when it ships. Until the
// service pages are on, "Services" is a plain link to the homepage block.
const NAV: NavItem[] = [
  {
    label: 'Services',
    href: '/#services',
    id: 'services',
    children: FLAGS.SHOW_SERVICE_PAGES ? SERVICE_LINKS : undefined,
  },
  { label: 'About', href: '/#about', id: 'about' },
  { label: 'Contact', href: '/contact', id: 'contact' },
];

/** A section counts as in view once its top passes this far down the viewport (just under the navbar). */
const ACTIVE_OFFSET = 150;

/**
 * Sticky header (spec 7.4): transparent over the hero, solid after 16px of
 * scroll, 104px tall like the previous site. A dot under the nav links marks
 * the section in view and slides between links, as on the previous site.
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const pathname = usePathname();
  const onServicePage = pathname.startsWith('/services/');
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const [dot, setDot] = useState<{ left: number; top: number } | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      // Homepage only: the last nav section (in page order) whose top has passed the line under the navbar
      let current: string | null = null;
      if (pathname === '/') {
        for (const { id } of NAV) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= ACTIVE_OFFSET) current = id;
        }
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  // Services menu: close on Escape (focus back to its button) or a click outside it
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [menu]);

  // Put the dot under the active link, and keep it there when the layout changes size
  useLayoutEffect(() => {
    const place = () => {
      const link = active ? linkRefs.current[active] : null;
      setDot(link ? { left: link.offsetLeft + link.offsetWidth / 2 - 2, top: link.offsetTop + link.offsetHeight + 6 } : null);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Mobile sheet: lock scroll, trap focus, close on Escape or when the viewport grows past the breakpoint.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    sheet?.querySelector<HTMLElement>('a, button')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (e.key !== 'Tab' || !sheet) return;
      const focusable = sheet.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onBreakpoint = () => desktop.matches && setOpen(false);

    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, [open, close]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-200 ${
        solid
          ? 'border-cb-border bg-cb-bg shadow-[0_6px_24px_rgb(0_0_0/0.25)]'
          : 'border-transparent bg-transparent'
      }`}
    >
      <div className="cb-container flex h-26 items-center justify-between">
        <Link href="/" aria-label="CosmoBits Technologies home" className="flex min-h-11 shrink-0 items-center rounded-sm">
          <Image
            src="/cosmobits-technologies-logo-web.png"
            alt="CosmoBits Technologies"
            width={900}
            height={284}
            sizes="115px"
            priority
            className="h-8 w-auto lg:h-9"
          />
        </Link>

        <nav aria-label="Main" className="relative hidden items-center gap-9 text-[15px] lg:flex">
          {NAV.map((item) =>
            item.children ? (
              <div
                key={item.id}
                ref={menuRef}
                className="relative"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setMenu(false);
                }}
              >
                <button
                  ref={(el) => {
                    menuButtonRef.current = el;
                    linkRefs.current[item.id] = el;
                  }}
                  type="button"
                  aria-expanded={menu}
                  aria-controls="services-menu"
                  onClick={() => setMenu((m) => !m)}
                  className={`flex min-h-11 items-center gap-1 transition-colors ${
                    active === item.id || onServicePage ? 'text-cb-brand' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform duration-200 motion-reduce:transition-none ${menu ? 'rotate-180' : ''}`}
                  />
                </button>
                <ul
                  id="services-menu"
                  hidden={!menu}
                  className="absolute left-1/2 top-full mt-3 w-64 -translate-x-1/2 rounded-xl border border-cb-border bg-cb-bg p-2 shadow-[0_12px_32px_rgb(0_0_0/0.35)]"
                >
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        aria-current={pathname === child.href ? 'page' : undefined}
                        onClick={() => setMenu(false)}
                        className={`flex min-h-11 items-center rounded-lg px-3 transition-colors hover:bg-cb-surface ${
                          pathname === child.href ? 'text-cb-brand' : 'text-white/80 hover:text-white'
                        }`}
                      >
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <a
                key={item.href}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={item.href}
                aria-current={pathname === item.href ? 'page' : active === item.id ? 'location' : undefined}
                className={`transition-colors ${
                  active === item.id || pathname === item.href ? 'text-cb-brand' : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ),
          )}
          <BookingLink className="cb-btn" />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute h-1 w-1 rounded-full bg-cb-brand transition-[left,opacity] duration-300 ease-out ${
              dot ? 'opacity-100' : 'opacity-0'
            }`}
            style={dot ?? undefined}
          />
        </nav>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => (open ? close() : setOpen(true))}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="-mr-3 flex h-12 w-12 items-center justify-center rounded-md text-white lg:hidden"
        >
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-x-0 bottom-0 top-26 flex flex-col overflow-y-auto border-t border-cb-border bg-cb-bg lg:hidden"
        >
          <nav aria-label="Main" className="cb-container flex flex-col py-4">
            {NAV.map((item) =>
              item.children ? (
                <div key={item.id} className="border-b border-cb-border pb-3">
                  <p className="flex min-h-14 items-center text-xl font-semibold">{item.label}</p>
                  <ul>
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          onClick={() => setOpen(false)}
                          aria-current={pathname === child.href ? 'page' : undefined}
                          className={`flex min-h-12 items-center pl-4 text-lg ${
                            pathname === child.href ? 'text-cb-brand' : 'text-cb-muted'
                          }`}
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === item.href ? 'page' : active === item.id ? 'location' : undefined}
                  className={`flex min-h-14 items-center border-b border-cb-border text-xl font-semibold ${
                    active === item.id || pathname === item.href ? 'text-cb-brand' : ''
                  }`}
                >
                  {item.label}
                </a>
              ),
            )}
            <BookingLink className="cb-btn cb-btn--lg mt-8" onClick={() => setOpen(false)} />
          </nav>

          <div className="cb-container mt-auto flex flex-col gap-1 pb-8 pt-6 text-cb-muted">
            <a href={`tel:${CONTACT.phoneE164}`} className="flex min-h-12 items-center gap-3">
              <Phone size={18} aria-hidden="true" />
              {CONTACT.phoneDisplay}
            </a>
            {CONTACT.whatsappE164 && (
              <a href={whatsappUrl(CONTACT.whatsappE164)} className="flex min-h-12 items-center gap-3">
                WhatsApp
              </a>
            )}
            <a href={`mailto:${CONTACT.email}`} className="flex min-h-12 items-center">
              {CONTACT.email}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
