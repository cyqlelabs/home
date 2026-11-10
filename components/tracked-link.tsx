'use client';

import { trackCTA, trackAndNavigate } from '@/lib/analytics';
import { type ReactNode } from 'react';

const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export function appendUtmParams(href: string): string {
  // An in-page anchor keeps the current URL, UTMs included.
  if (href.startsWith('#')) return href;
  try {
    const pageParams = new URLSearchParams(window.location.search);
    const utms = new URLSearchParams();
    let hasUtm = false;
    for (const param of UTM_PARAMS) {
      const value = pageParams.get(param);
      if (value) {
        utms.set(param, value);
        hasUtm = true;
      }
    }
    if (!hasUtm) return href;
    // The query must precede the fragment, or the anchor stops matching an element id.
    const [path, fragment] = href.split('#', 2);
    const separator = path.includes('?') ? '&' : '?';
    return `${path}${separator}${utms.toString()}${fragment === undefined ? '' : `#${fragment}`}`;
  } catch {
    return href;
  }
}

interface TrackedLinkProps {
  href: string;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  target?: '_blank' | '_self' | '_parent' | '_top';
  rel?: string;
  trackingKey:
    | 'ctaStartTrial'
    | 'aboutPageCTA'
    | 'powerOnButton'
    | 'navbarTryForFree'
    | 'navbarLogIn'
    | 'aiSectionTryFree'
    | 'footerApiDocs'
    | 'footerContactSupport'
    | 'navbarFeatures'
    | 'navbarUseCases'
    | 'navbarPricing'
    | 'navbarApi'
    | 'navbarAbout'
    | 'navbarFactor'
    | 'aiSectionMeetFactor'
    | 'factorHeroSignup'
    | 'factorHeroDemo'
    | 'factorFinalCta'
    | 'aiSectionAgents'
    | 'agentsHeroSignup'
    | 'agentsConnectSignup'
    | 'navbarAgents'
    | 'agentsHeroApi'
    | 'agentsApiDocs'
    | 'agentsMeetFactor'
    | 'agentsPricingSignup'
    | 'agentsComparePlans'
    | 'agentsFinalCta'
    | 'apiTeaserCta'
    | 'footerHome'
    | 'footerAbout'
    | 'footerPrivacy'
    | 'footerTerms'
    | 'footerCookies';
}

export default function TrackedLink({
  href,
  onClick,
  children,
  className,
  target,
  rel,
  trackingKey,
}: TrackedLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const destination = appendUtmParams(href);
    trackAndNavigate(destination, trackCTA[trackingKey], e, target);
    if (onClick) {
      onClick();
    }
  };

  return (
    <a href={href} onClick={handleClick} className={className} target={target} rel={rel}>
      {children}
    </a>
  );
}
