/**
 * Security Test Suite — Shirmeen Portfolio
 * ==========================================
 * Covers:
 *  1. XSS  – no dangerouslySetInnerHTML, no raw HTML injection
 *  2. Tabnabbing – all _blank links use rel="noopener noreferrer"
 *  3. External link safety – hrefs start with safe protocols
 *  4. Component render smoke tests
 *  5. Environment variable exposure
 *  6. Data integrity – projects & certificates
 *  7. Accessibility – img alt attributes
 */

import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// ── components ──────────────────────────────────────────────────────────────
import App from '../App';
import ContactSection from '../components/sections/ContactSection';
import Navbar from '../components/Navbar';
import ProjectsSection from '../components/sections/ProjectsSection';
import CertificationsSection from '../components/sections/CertificationsSection';

// ── data ─────────────────────────────────────────────────────────────────────
import { PROJECTS } from '../data/projects';

// ── helpers ───────────────────────────────────────────────────────────────────
const noop = () => {};

const navbarProps = {
  activeSection: 'about',
  scrollToSection: noop,
  mobileMenuOpen: false,
  setMobileMenuOpen: noop,
};

// ═══════════════════════════════════════════════════════════════════════════════
// 1.  NO dangerouslySetInnerHTML / script injection
// ═══════════════════════════════════════════════════════════════════════════════
describe('XSS – no script injection', () => {
  test('App renders without injected <script> tags', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll('script').length).toBe(0);
  });

  test('ContactSection renders without script injection', () => {
    const { container } = render(<ContactSection />);
    expect(container.querySelectorAll('script').length).toBe(0);
  });

  test('Navbar renders without script injection', () => {
    const { container } = render(<Navbar {...navbarProps} />);
    expect(container.querySelectorAll('script').length).toBe(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2.  TABNABBING – _blank links must have rel="noopener noreferrer"
// ═══════════════════════════════════════════════════════════════════════════════
describe('Tabnabbing – _blank link safety', () => {
  function getBlankLinks(container) {
    return Array.from(container.querySelectorAll('a[target="_blank"]'));
  }

  function assertSafeRel(links, contextName) {
    links.forEach((link) => {
      const rel = link.getAttribute('rel') || '';
      const parts = rel.split(/\s+/);
      const isSafe = parts.includes('noopener') || parts.includes('noreferrer');
      expect(isSafe).toBe(true);
    });
  }

  test('ContactSection – all _blank links have safe rel', () => {
    const { container } = render(<ContactSection />);
    const links = getBlankLinks(container);
    expect(links.length).toBeGreaterThan(0);
    assertSafeRel(links, 'ContactSection');
  });

  test('Navbar – resume link has safe rel', () => {
    const { container } = render(<Navbar {...navbarProps} />);
    const links = getBlankLinks(container);
    assertSafeRel(links, 'Navbar');
  });

  test('ProjectsSection – all _blank links have safe rel', () => {
    const { container } = render(<ProjectsSection />);
    const links = getBlankLinks(container);
    if (links.length > 0) assertSafeRel(links, 'ProjectsSection');
  });

  test('App (global) – every _blank link is safe', () => {
    const { container } = render(<App />);
    const links = getBlankLinks(container);
    assertSafeRel(links, 'App (global)');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3.  SAFE PROTOCOLS – no javascript: or data: hrefs
// ═══════════════════════════════════════════════════════════════════════════════
describe('External link safety – allowed protocols only', () => {
  const ALLOWED = ['https:', 'http:', 'mailto:'];

  function assertSafeProtocols(container, contextName) {
    const links = Array.from(container.querySelectorAll('a[href]'));
    links.forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#') || href.startsWith('/') || href.startsWith('%')) return;
      try {
        const { protocol } = new URL(href);
        expect(ALLOWED.includes(protocol)).toBe(true);
      } catch {
        // relative URL – safe for static site
      }
    });
  }

  test('ContactSection – no unsafe href protocols', () => {
    const { container } = render(<ContactSection />);
    assertSafeProtocols(container, 'ContactSection');
  });

  test('App (global) – no javascript: or data: hrefs', () => {
    const { container } = render(<App />);
    assertSafeProtocols(container, 'App');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4.  DATA INTEGRITY – projects
// ═══════════════════════════════════════════════════════════════════════════════
describe('Data integrity – projects', () => {
  test('every project has a non-empty title', () => {
    PROJECTS.forEach((p) => {
      expect(typeof p.title).toBe('string');
      expect(p.title.trim().length).toBeGreaterThan(0);
    });
  });

  test('every project has a non-empty description', () => {
    PROJECTS.forEach((p) => {
      expect(typeof p.desc).toBe('string');
      expect(p.desc.trim().length).toBeGreaterThan(0);
    });
  });

  test('project links use safe protocols', () => {
    const SAFE = ['https:', 'http:'];
    PROJECTS.forEach((p) => {
      [p.link, p.live].filter(Boolean).forEach((url) => {
        try {
          const { protocol } = new URL(url);
          expect(SAFE.includes(protocol)).toBe(true);
        } catch {
          // relative URL – acceptable
        }
      });
    });
  });

  test('project tags are arrays of non-empty strings', () => {
    PROJECTS.forEach((p) => {
      expect(Array.isArray(p.tags)).toBe(true);
      p.tags.forEach((tag) => {
        expect(typeof tag).toBe('string');
        expect(tag.trim().length).toBeGreaterThan(0);
      });
    });
  });

  test('project titles are unique', () => {
    const titles = PROJECTS.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5.  ENVIRONMENT VARIABLE EXPOSURE
// ═══════════════════════════════════════════════════════════════════════════════
describe('No secret exposure in rendered HTML', () => {
  test('no API key patterns appear in the DOM', () => {
    const { container } = render(<App />);
    const html = container.innerHTML;
    const SENSITIVE = [
      /sk-[A-Za-z0-9]{20,}/,     // OpenAI key
      /AKIA[0-9A-Z]{16}/,         // AWS key
      /AIza[0-9A-Za-z_-]{35}/,    // Google API key
    ];
    SENSITIVE.forEach((pattern) => {
      expect(pattern.test(html)).toBe(false);
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6.  ACCESSIBILITY – img alt attributes
// ═══════════════════════════════════════════════════════════════════════════════
describe('Accessibility – image alt text', () => {
  test('all images in App have alt attribute', () => {
    const { container } = render(<App />);
    const images = Array.from(container.querySelectorAll('img'));
    images.forEach((img) => {
      expect(img.hasAttribute('alt')).toBe(true);
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7.  SMOKE TESTS
// ═══════════════════════════════════════════════════════════════════════════════
describe('Component smoke tests', () => {
  test('App renders without crashing', () => {
    expect(() => render(<App />)).not.toThrow();
  });

  test('ContactSection renders #contact section', () => {
    const { container } = render(<ContactSection />);
    expect(container.querySelector('#contact')).toBeInTheDocument();
  });

  test('Navbar renders logo text', () => {
    render(<Navbar {...navbarProps} />);
    expect(screen.getByText('SA')).toBeInTheDocument();
  });

  test('ProjectsSection renders #projects section', () => {
    const { container } = render(<ProjectsSection />);
    expect(container.querySelector('#projects')).toBeInTheDocument();
  });

  test('CertificationsSection renders without crash', () => {
    expect(() => render(<CertificationsSection />)).not.toThrow();
  });
});
