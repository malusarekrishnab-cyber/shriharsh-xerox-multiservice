import {FAQ_ITEMS, UI_COPY} from '../data/translations';
import {WebsiteContentConfig} from '../types';

export const DEFAULT_WEBSITE_CONTENT: WebsiteContentConfig = {
  heroTitle: {
    mr: UI_COPY.mr.hero.headline,
    en: UI_COPY.en.hero.headline,
  },
  heroSubtitle: {
    mr: UI_COPY.mr.hero.subtitle,
    en: UI_COPY.en.hero.subtitle,
  },
  heroBannerUrl: '',
  aboutTitle: {
    mr: UI_COPY.mr.whyUs.title,
    en: UI_COPY.en.whyUs.title,
  },
  aboutSubtitle: {
    mr: UI_COPY.mr.whyUs.subtitle,
    en: UI_COPY.en.whyUs.subtitle,
  },
  servicesSectionTitle: {
    mr: UI_COPY.mr.search.sectionTitle,
    en: UI_COPY.en.search.sectionTitle,
  },
  servicesSectionSubtitle: {
    mr: UI_COPY.mr.search.sectionSubtitle,
    en: UI_COPY.en.search.sectionSubtitle,
  },
  contactSectionTitle: {
    mr: UI_COPY.mr.contact.title,
    en: UI_COPY.en.contact.title,
  },
  contactSectionSubtitle: {
    mr: UI_COPY.mr.contact.subtitle,
    en: UI_COPY.en.contact.subtitle,
  },
  footerTagline: {
    mr: UI_COPY.mr.footer.tagline,
    en: UI_COPY.en.footer.tagline,
  },
  footerDisclaimer: {
    mr: UI_COPY.mr.footer.disclaimer,
    en: UI_COPY.en.footer.disclaimer,
  },
  announcement: {
    enabled: false,
    text: {
      mr: '',
      en: '',
    },
  },
  promotionalBanner: {
    enabled: false,
    title: {
      mr: '',
      en: '',
    },
    description: {
      mr: '',
      en: '',
    },
  },
  notices: [],
  faqItems: FAQ_ITEMS,
};
