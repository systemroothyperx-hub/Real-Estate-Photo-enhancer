'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-text-primary">
          <div className="rounded-lg bg-accent p-2 text-accent-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-base font-semibold tracking-tight">PhotoEnhance</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-text-secondary md:flex">
          <Link href="/" className="hover:text-text-primary">
            Home
          </Link>
          <Link href="/#features" className="hover:text-text-primary">
            Features
          </Link>
          <Link href="/#how-it-works" className="hover:text-text-primary">
            Workflow
          </Link>
          <Link href="/editor" className="hover:text-text-primary">
            Editor
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent-hover">
            <Link href="/editor">Get Started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
