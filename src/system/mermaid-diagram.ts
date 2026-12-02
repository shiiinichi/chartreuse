import { useEffect, useRef, useState } from 'react';

type Mermaid = typeof import('mermaid')['default'];

let mermaidLoad: Promise<Mermaid> | undefined;
// Mermaid's configuration is global, so each draw sets the theme and renders before the next one starts.
let queue: Promise<unknown> = Promise.resolve();
let drawCount = 0;

// Loaded on first use, so pages without a diagram never download Mermaid.
function loadMermaid() {
  mermaidLoad ??= import('mermaid').then(module => module.default, error => {
    mermaidLoad = undefined;
    throw error;
  });
  return mermaidLoad;
}

function channels(color: string) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1];
  if (hex) return [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16));
  return (color.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
}

// Mermaid derives its shades from real colors, so each token is resolved where the diagram sits: light-dark()
// follows that element's color scheme, and canvas normalizes the result to a hex value Mermaid can read.
function diagramTheme(host: HTMLElement) {
  const document = host.ownerDocument;
  const view = document.defaultView!;
  const probe = document.createElement('span');
  probe.hidden = true;
  host.append(probe);
  const context = document.createElement('canvas').getContext('2d');
  const color = (token: string) => {
    probe.style.color = `var(${token})`;
    const value = view.getComputedStyle(probe).color;
    if (!context) return value;
    context.fillStyle = '#000';
    context.fillStyle = value;
    return String(context.fillStyle);
  };
  const text = color('--cr-color-text');
  const surface = color('--cr-color-surface');
  const subtle = color('--cr-color-subtle');
  const canvas = color('--cr-color-canvas');
  const border = color('--cr-color-border');
  const strong = color('--cr-color-input-border');
  const muted = color('--cr-color-muted');
  const fontFamily = view.getComputedStyle(host).fontFamily;
  probe.remove();
  const [red, green, blue] = channels(surface);
  return {
    fontFamily,
    themeVariables: {
      darkMode: (red * 299 + green * 587 + blue * 114) / 1000 < 128,
      fontFamily,
      fontSize: '13px',
      // Chartreuse surfaces are flat and bordered; Mermaid's node shadow reads as a glow on dark backgrounds.
      dropShadow: 'none',
      background: subtle,
      textColor: text,
      titleColor: text,
      lineColor: muted,
      primaryColor: surface,
      primaryTextColor: text,
      primaryBorderColor: strong,
      secondaryColor: color('--cr-color-success-bg'),
      secondaryTextColor: text,
      secondaryBorderColor: strong,
      tertiaryColor: canvas,
      tertiaryTextColor: text,
      tertiaryBorderColor: border,
      mainBkg: surface,
      nodeBorder: strong,
      clusterBkg: canvas,
      clusterBorder: border,
      edgeLabelBackground: subtle,
      noteBkgColor: color('--cr-color-warning-bg'),
      noteTextColor: text,
      noteBorderColor: border,
      actorBkg: surface,
      actorBorder: strong,
      actorTextColor: text,
      actorLineColor: muted,
      signalColor: text,
      signalTextColor: text,
      labelBoxBkgColor: surface,
      labelBoxBorderColor: strong,
      labelTextColor: text,
      loopTextColor: text,
    },
  };
}

/** Draws Mermaid source as an SVG string, or resolves null when it does not parse or cannot be drawn. */
function drawMermaid(source: string, host: HTMLElement): Promise<string | null> {
  const draw = queue.then(async () => {
    const mermaid = await loadMermaid();
    const { fontFamily, themeVariables } = diagramTheme(host);
    // Strict keeps labels as sanitized text and turns off click handlers; diagram directives cannot change it.
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: 'base', fontFamily, themeVariables });
    if (!(await mermaid.parse(source, { suppressErrors: true }))) return null;
    const id = `cr-mermaid-${++drawCount}`;
    try {
      return (await mermaid.render(id, source)).svg;
    } catch {
      host.ownerDocument.getElementById(`d${id}`)?.remove();
      return null;
    }
  }).catch(() => null);
  queue = draw;
  return draw;
}

/**
 * Draws a Mermaid code block once its element is mounted, and again when the source or the system color
 * scheme changes. svg is the latest diagram drawn, or null when the source does not draw; drawing is true
 * until the first attempt finishes.
 */
export function useMermaidDiagram(source: string | null, host: HTMLElement | null) {
  const [result, setResult] = useState<{ svg: string | null } | null>(null);
  const [scheme, setScheme] = useState(0);
  const drawn = useRef(false);

  useEffect(() => {
    const media = host?.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (source === null || !media) return;
    const change = () => setScheme(value => value + 1);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, [source === null, host]);

  useEffect(() => {
    if (source === null || !host) return;
    let current = true;
    // Streamed or edited source settles before it redraws; the first draw starts at once.
    const timer = setTimeout(() => {
      void drawMermaid(source, host).then(svg => {
        if (!current) return;
        drawn.current = true;
        setResult({ svg });
      });
    }, drawn.current ? 250 : 0);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [source, host, scheme]);

  return { svg: source === null ? null : result?.svg ?? null, drawing: source !== null && !result };
}
