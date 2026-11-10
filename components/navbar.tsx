'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, X, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useTranslations } from '@/components/language-provider';
import LanguageSwitcher from '@/components/language-switcher';
import { useLocale } from 'next-intl';
import Link from 'next/link';
import TrackedLink from '@/components/tracked-link';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const t = useTranslations();
  const locale = useLocale();

  const getLink = (id: string) => {
    return `/${locale}#${id}`;
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-black/90 backdrop-blur-md py-3 shadow-2xl border-b border-white/5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link
              href={`/${locale}`}
              className="text-2xl font-bold text-foreground flex items-center gap-3"
            >
              <img
                src="/logo-mid.png"
                alt="Cyqle Logo"
                className="w-8 h-8 md:w-10 md:h-10 flex-shrink-0 object-contain"
              />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300">
                Cyqle
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <TrackedLink
              href={getLink('features')}
              trackingKey="navbarFeatures"
              className="text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.features')}
            </TrackedLink>
            <TrackedLink
              href={getLink('useCases')}
              trackingKey="navbarUseCases"
              className="text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.useCases')}
            </TrackedLink>
            <TrackedLink
              href={`/${locale}/agents`}
              trackingKey="navbarAgents"
              className="text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.agents')}
            </TrackedLink>
            <TrackedLink
              href={`/${locale}/factor`}
              trackingKey="navbarFactor"
              className="text-sky-400 hover:text-sky-300 transition-colors"
            >
              {t('navbar.factor')}
            </TrackedLink>
            <TrackedLink
              href={getLink('pricing')}
              trackingKey="navbarPricing"
              className="text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.pricing')}
            </TrackedLink>
            <TrackedLink
              href="https://api.cyqle.in/docs/"
              trackingKey="navbarApi"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.api')}
            </TrackedLink>
            <TrackedLink
              href={`/${locale}/about`}
              trackingKey="navbarAbout"
              className="text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.about')}
            </TrackedLink>
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <LanguageSwitcher />
            {/* <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}> */}
            {/*   {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className={`h-5 w-5 ${isScrolled && "text-gray-300"}`} />} */}
            {/* </Button> */}
            <TrackedLink
              href="https://app.cyqle.in/login"
              trackingKey="navbarLogIn"
              className="text-sm text-slate-300 hover:text-white transition-colors"
            >
              {t('navbar.logIn')}
            </TrackedLink>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white hover:border-gray-600"
            >
              <TrackedLink href="https://app.cyqle.in/signup" trackingKey="navbarTryForFree">
                {t('navbar.tryForFree')}
              </TrackedLink>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-4">
            <LanguageSwitcher />
            {/* <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}> */}
            {/*   {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className={`h-5 w-5 ${isScrolled && "text-gray-300"}`} />} */}
            {/* </Button> */}
            <Button
              variant="ghost"
              size="icon"
              className="text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-md">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex flex-col space-y-4">
              <TrackedLink
                href={getLink('features')}
                trackingKey="navbarFeatures"
                className="text-slate-300 hover:text-white transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.features')}
              </TrackedLink>
              <TrackedLink
                href={getLink('useCases')}
                trackingKey="navbarUseCases"
                className="text-slate-300 hover:text-white transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.useCases')}
              </TrackedLink>
              <TrackedLink
                href={`/${locale}/agents`}
                trackingKey="navbarAgents"
                className="text-slate-300 hover:text-white transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.agents')}
              </TrackedLink>
              <TrackedLink
                href={`/${locale}/factor`}
                trackingKey="navbarFactor"
                className="text-sky-400 hover:text-sky-300 transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.factor')}
              </TrackedLink>
              <TrackedLink
                href={getLink('pricing')}
                trackingKey="navbarPricing"
                className="text-slate-300 hover:text-white transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.pricing')}
              </TrackedLink>
              <TrackedLink
                href="https://api.cyqle.in/docs/"
                trackingKey="navbarApi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.api')}
              </TrackedLink>
              <TrackedLink
                href={`/${locale}/about`}
                trackingKey="navbarAbout"
                className="text-slate-300 hover:text-white transition-colors py-2"
                onClick={closeMobileMenu}
              >
                {t('navbar.about')}
              </TrackedLink>
              <div className="pt-4 flex flex-col space-y-3">
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full justify-center border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white hover:border-gray-600"
                >
                  <TrackedLink
                    href="https://app.cyqle.in/signup"
                    trackingKey="navbarTryForFree"
                    onClick={closeMobileMenu}
                  >
                    {t('navbar.tryForFree')}
                  </TrackedLink>
                </Button>
                <TrackedLink
                  href="https://app.cyqle.in/login"
                  trackingKey="navbarLogIn"
                  onClick={closeMobileMenu}
                  className="text-center text-slate-300 hover:text-white transition-colors py-2"
                >
                  {t('navbar.logIn')}
                </TrackedLink>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
