'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles, Zap, Shield } from 'lucide-react';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-surface py-24 md:py-32">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30 dark:opacity-20"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="flex justify-center mb-8">
            <Badge className="bg-accent text-accent-foreground border-0 px-4 py-2 text-sm font-medium hover:bg-accent-hover">
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Photo Enhancement
            </Badge>
          </div>

          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-text-primary">
              Professional Photo Editing
            </span>
            <br />
            <span className="text-text-primary">
              at Lightning Speed
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
            Transform your real estate photos with AI-powered enhancements. 
            Instant HDR merging, window pulling, sky replacement, and more—
            all in seconds, not hours.
          </p>

          {/* CTA Button */}
          <div className="flex justify-center mb-12">
            <Button
              size="lg"
              asChild
              className="bg-accent hover:bg-accent-hover text-accent-foreground px-8 py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 border-0"
            >
              <Link href="/editor">
                Try For Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-text-secondary">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-text-primary" />
              <span>Process in seconds</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-text-primary" />
              <span>Enterprise-grade security</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-text-primary" />
              <span>No credit card required</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-text-primary mb-2">
                10K+
              </div>
              <div className="text-text-secondary text-sm">Happy Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-text-primary mb-2">
                1M+
              </div>
              <div className="text-text-secondary text-sm">Photos Enhanced</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-text-primary mb-2">
                99.9%
              </div>
              <div className="text-text-secondary text-sm">Uptime</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
