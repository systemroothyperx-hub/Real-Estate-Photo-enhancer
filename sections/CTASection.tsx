'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function CTASection() {
  return (
    <section className="py-24 bg-accent relative overflow-visible">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(0,0,0,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex p-4 rounded-2xl bg-accent-foreground/10 backdrop-blur-sm">
              <Sparkles className="w-8 h-8 text-accent-foreground" />
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-4xl md:text-5xl font-bold text-accent-foreground mb-6">
            Ready to Transform Your Photos?
          </h2>

          {/* Description */}
          <p className="text-xl text-accent-foreground/80 mb-8 max-w-2xl mx-auto">
            Join thousands of real estate professionals who trust PhotoEnhance AI
            to deliver stunning results every time.
          </p>

          {/* CTA button */}
          <div className="flex justify-center">
            <Button
              size="lg"
              asChild
              className="bg-accent-foreground text-accent hover:bg-accent-foreground/95 hover:text-accent px-8 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all border-0"
            >
              <Link href="/editor">
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
