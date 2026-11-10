// Google Analytics event tracking utilities

export const trackEvent = (
  eventName: string,
  eventParams?: {
    event_category?: string;
    event_label?: string;
    value?: number;
    event_callback?: () => void;
    [key: string]: any;
  },
) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, {
      ...eventParams,
      transport_type: 'beacon', // Use beacon API for reliable delivery on page unload
    });
  }
};

const X_CONVERSION_EVENT_ID = 'tw-ppfx0-r36h3';

export const trackXConversion = (params: Record<string, any> = {}) => {
  if (typeof window !== 'undefined') {
    window.twq?.('event', X_CONVERSION_EVENT_ID, params);
  }
};

// Predefined event tracking functions for common CTAs
export const trackCTA = {
  powerOnButton: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'CTA',
      event_label: 'Power On Button - Hero',
      button_location: 'hero_section',
      button_text: 'Start Engine',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
    trackXConversion({ conversion_source: 'power_on_button_hero' });
  },

  moreInfoButton: () => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'More Info Button - Hero',
      button_location: 'hero_section',
      button_text: 'More Info',
    });
  },

  pricingPlan: (planName: string, pricingMode: string, tier?: string) => {
    trackEvent('click', {
      event_category: 'Pricing',
      event_label: `${planName} - ${pricingMode}${tier ? ` - ${tier}` : ''}`,
      button_location: 'pricing_section',
      plan_name: planName,
      pricing_mode: pricingMode,
      ...(tier && { tier }),
    });
    trackXConversion({
      conversion_source: 'pricing_plan',
      plan_name: planName,
      pricing_mode: pricingMode,
      ...(tier && { tier }),
    });
  },

  customQuoteOpen: () => {
    trackEvent('click', {
      event_category: 'Pricing',
      event_label: 'Custom Quote - Open Dialog',
      button_location: 'pricing_section',
      button_text: 'Request a Quote',
    });
  },

  customQuoteSubmit: (seats: string) => {
    trackEvent('form_submit', {
      event_category: 'Pricing',
      event_label: `Custom Quote - ${seats} seats`,
      button_location: 'pricing_section',
      seats_requested: seats,
    });
    trackXConversion({ conversion_source: 'custom_quote_submit', seats_requested: seats });
  },

  ctaStartTrial: () => {
    trackEvent('click', {
      event_category: 'CTA',
      event_label: 'Get Started Now - Bottom CTA',
      button_location: 'bottom_cta_section',
      button_text: 'Get Started Now',
    });
    trackXConversion({ conversion_source: 'cta_start_trial_bottom' });
  },

  navbarTryForFree: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'CTA',
      event_label: 'Try for Free - Navbar',
      button_location: 'navbar',
      button_text: 'Try for Free',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
    trackXConversion({ conversion_source: 'navbar_try_for_free' });
  },

  navbarLogIn: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'Log In - Navbar',
      button_location: 'navbar',
      button_text: 'Log In',
      destination: 'https://app.cyqle.in/login',
      event_callback: callback,
    });
  },

  aboutPageCTA: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'CTA',
      event_label: 'Try Cyqle Free - About Page',
      button_location: 'about_page_cta',
      button_text: 'Try Cyqle Free',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
    trackXConversion({ conversion_source: 'about_page_cta' });
  },

  aiSectionTryFree: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'CTA',
      event_label: 'Try It Free - AI Section',
      button_location: 'ai_section',
      button_text: 'Try It Free',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
    trackXConversion({ conversion_source: 'ai_section_try_free' });
  },

  footerApiDocs: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'API Documentation',
      button_location: 'footer_help_support',
      button_text: 'API Documentation',
      destination: 'https://api.cyqle.in/docs/',
      event_callback: callback,
    });
  },

  footerContactSupport: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'Contact Support',
      button_location: 'footer_help_support',
      button_text: 'Contact Support',
      destination: 'mailto:support@cyqle.in?subject=Support%20Request%20from%20Website',
      event_callback: callback,
    });
  },

  navbarFeatures: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'Features - Navbar',
      button_location: 'navbar',
      button_text: 'Features',
      destination: '#features',
      event_callback: callback,
    });
  },

  navbarUseCases: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'Use Cases - Navbar',
      button_location: 'navbar',
      button_text: 'Use Cases',
      destination: '#useCases',
      event_callback: callback,
    });
  },

  navbarPricing: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'Pricing - Navbar',
      button_location: 'navbar',
      button_text: 'Pricing',
      destination: '#pricing',
      event_callback: callback,
    });
  },

  navbarAbout: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'About - Navbar',
      button_location: 'navbar',
      button_text: 'About',
      event_callback: callback,
    });
  },

  navbarFactor: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'Factor - Navbar',
      button_location: 'navbar',
      button_text: 'Factor',
      event_callback: callback,
    });
  },

  aiSectionMeetFactor: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Landing',
      event_label: 'AI Section - Meet Factor',
      button_location: 'landing_ai_section',
      button_text: 'Meet Factor',
      event_callback: callback,
    });
  },

  factorHeroSignup: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Factor',
      event_label: 'Factor Hero - Power On a Desktop',
      button_location: 'factor_hero',
      button_text: 'Power On a Desktop',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
  },

  factorHeroDemo: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Factor',
      event_label: 'Factor Hero - See it co-drive',
      button_location: 'factor_hero',
      button_text: 'See it co-drive',
      destination: '#codrive',
      event_callback: callback,
    });
  },

  factorFinalCta: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Factor',
      event_label: 'Factor Final CTA - Power On a Desktop',
      button_location: 'factor_final_cta',
      button_text: 'Power On a Desktop',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
  },

  aiSectionAgents: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Landing',
      event_label: 'AI Section - Agent sandbox',
      button_location: 'landing_ai_section',
      button_text: 'Agent sandbox',
      event_callback: callback,
    });
  },

  agentsHeroSignup: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Hero - Connect your agent',
      button_location: 'agents_hero',
      button_text: 'Connect your agent',
      destination: 'https://app.cyqle.in/signup?next=/agents',
      event_callback: callback,
    });
  },

  agentsConnectSignup: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Connect - Get your command',
      button_location: 'agents_connect',
      button_text: 'Get your command',
      destination: 'https://app.cyqle.in/signup?next=/agents',
      event_callback: callback,
    });
  },

  navbarAgents: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'Navbar - Agents',
      button_location: 'navbar',
      button_text: 'Agents',
      event_callback: callback,
    });
  },

  agentsHeroApi: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Hero - See the API',
      button_location: 'agents_hero',
      button_text: 'See the API',
      destination: '#api',
      event_callback: callback,
    });
  },

  agentsApiDocs: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents API - Read the API docs',
      button_location: 'agents_api',
      button_text: 'Read the API docs',
      destination: 'https://api.cyqle.in/docs/',
      event_callback: callback,
    });
  },

  agentsMeetFactor: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Factor band - Meet Factor',
      button_location: 'agents_factor',
      button_text: 'Meet Factor',
      event_callback: callback,
    });
  },

  agentsPricingSignup: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Pricing - Start a free desktop',
      button_location: 'agents_pricing',
      button_text: 'Start a free desktop',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
  },

  agentsComparePlans: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Pricing - Compare plans',
      button_location: 'agents_pricing',
      button_text: 'Compare plans',
      event_callback: callback,
    });
  },

  agentsFinalCta: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Agents',
      event_label: 'Agents Final CTA - Start a free desktop',
      button_location: 'agents_final_cta',
      button_text: 'Start a free desktop',
      destination: 'https://app.cyqle.in/signup',
      event_callback: callback,
    });
  },

  navbarApi: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Navigation',
      event_label: 'API - Navbar',
      button_location: 'navbar',
      button_text: 'API',
      destination: 'https://api.cyqle.in/docs/',
      event_callback: callback,
    });
  },

  apiTeaserCta: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Landing',
      event_label: 'API Teaser - See the API docs',
      button_location: 'landing_api_teaser',
      button_text: 'See the API docs',
      destination: 'https://api.cyqle.in/docs/',
      event_callback: callback,
    });
  },

  footerHome: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'Home - Logo',
      button_location: 'footer',
      button_text: 'Cyqle Logo',
      event_callback: callback,
    });
  },

  footerAbout: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'About Us',
      button_location: 'footer_company',
      button_text: 'About Us',
      event_callback: callback,
    });
  },

  footerPrivacy: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'Privacy Policy',
      button_location: 'footer_company',
      button_text: 'Privacy Policy',
      event_callback: callback,
    });
  },

  footerTerms: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'Terms of Service',
      button_location: 'footer_company',
      button_text: 'Terms of Service',
      event_callback: callback,
    });
  },

  footerCookies: (callback?: () => void) => {
    trackEvent('click', {
      event_category: 'Footer',
      event_label: 'Cookies',
      button_location: 'footer_company',
      button_text: 'Cookies',
      event_callback: callback,
    });
  },
};

// Helper function for links that navigate away - ensures tracking completes before navigation
export const trackAndNavigate = (
  href: string,
  trackingFn: (callback?: () => void) => void,
  e?: React.MouseEvent,
  target?: string,
) => {
  if (e) {
    e.preventDefault();
  }

  let navigated = false;
  const navigate = () => {
    if (!navigated) {
      navigated = true;
      if (target === '_blank') {
        window.open(href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = href;
      }
    }
  };

  // Track event with callback
  trackingFn(navigate);

  // Fallback: navigate after 300ms if callback hasn't fired
  setTimeout(navigate, 300);
};
