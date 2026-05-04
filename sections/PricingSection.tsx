'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '@/constants';

export function PricingSection() {
  return (
    <section id="pricing" className="py-24 bg-surface">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Simple, Transparent Pricing
            </span>
          </h2>
          <p className="text-xl text-text-secondary">
            Choose the plan that fits your needs. Upgrade or downgrade anytime.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {SUBSCRIPTION_PLANS.map((plan, index) => (
            <Card
              key={plan.id}
              className={`relative p-6 bg-card ${
                plan.popular === true
                  ? 'border-2 border-purple-500 shadow-2xl scale-105 z-10'
                  : 'border-2 border-border hover:border-purple-300 dark:hover:border-purple-400'
              } transition-all duration-300`}
            >
              {/* Popular badge */}
              {plan.popular === true && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 px-4 py-1">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}

              {/* Plan name */}
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2 text-text-primary">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  {plan.price !== null ? (
                    <>
                      <span className="text-4xl font-bold text-text-primary">${plan.price}</span>
                      <span className="text-text-secondary">/month</span>
                    </>
                  ) : (
                    <span className="text-4xl font-bold text-text-primary">Custom</span>
                  )}
                </div>
              </div>

              {/* Images count */}
              <div className="mb-6 pb-6 border-b border-border">
                <p className="text-text-secondary">
                  {plan.imagesPerMonth === -1
                    ? 'Unlimited images'
                    : `${plan.imagesPerMonth.toLocaleString()} images/month`}
                </p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-text-secondary">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA button */}
              <Button
                className={`w-full ${
                  plan.popular === true
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white'
                    : 'bg-secondary hover:bg-secondary/80 text-text-primary'
                }`}
              >
                {plan.tier === 'enterprise' ? 'Contact Sales' : 'Get Started'}
              </Button>
            </Card>
          ))}
        </div>

        {/* Bottom text */}
        <div className="text-center mt-12">
          <p className="text-text-secondary mb-2">
            All plans include 14-day free trial. No credit card required.
          </p>
          <a
            href="#"
            className="text-purple-600 hover:text-purple-700 font-semibold inline-flex items-center gap-2"
          >
            Compare all features →
          </a>
        </div>
      </div>
    </section>
  );
}
