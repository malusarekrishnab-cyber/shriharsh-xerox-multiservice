import {useEffect} from 'react';
import {HERO_IMAGE_PATH} from '../data/services';

interface SeoHeadProps {
  title: string;
  description: string;
  keywords?: string;
  siteName?: string;
  ogType?: 'website' | 'article';
  imagePath?: string;
  language?: 'mr' | 'en';
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  keywords,
  siteName = 'Shriharsh Xerox & Multi Services',
  ogType = 'website',
  imagePath = HERO_IMAGE_PATH,
  language = 'mr',
  jsonLd,
}: SeoHeadProps) {
  const serializedSchema = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = `${origin}${window.location.pathname}`;
    const absoluteImage = imagePath.startsWith('http')
      ? imagePath
      : `${origin}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;

    document.title = title;
    upsertCanonical(currentUrl);

    upsertMeta('name', 'description', description);
    if (keywords && keywords.trim()) {
      upsertMeta('name', 'keywords', keywords.trim());
    }
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', currentUrl);
    upsertMeta('property', 'og:image', absoluteImage);
    upsertMeta('property', 'og:locale', language === 'mr' ? 'mr_IN' : 'en_IN');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteImage);

    const existingScript = document.head.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-route-schema="true"]'
    );

    if (serializedSchema) {
      const script = existingScript || document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-route-schema', 'true');
      script.textContent = serializedSchema;
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const routeScript = document.head.querySelector<HTMLScriptElement>(
        'script[type="application/ld+json"][data-route-schema="true"]'
      );
      if (routeScript) {
        routeScript.remove();
      }
    };
  }, [title, description, keywords, siteName, ogType, imagePath, language, serializedSchema]);

  return null;
}
