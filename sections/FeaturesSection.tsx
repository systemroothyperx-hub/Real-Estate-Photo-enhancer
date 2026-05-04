'use client';

import { Card } from '@/components/ui/card';
import { 
  Sunrise, 
  Frame, 
  Cloud, 
  Palette, 
  Maximize, 
  Lightbulb, 
  Lock, 
  Wand2,
  Droplet,
  Scan
} from 'lucide-react';
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from 'react-compare-slider';

const features = [
  {
    icon: Sunrise,
    title: 'HDR Merging',
    description: 'Instantly group and merge multiple exposures into a single high dynamic range image. The result is a balanced, natural look that captures the full depth of your image.',
    gradient: 'from-orange-500 to-pink-500',
    beforeImage: '/features/hdr-before.png',
    afterImage: '/features/hdr-after.png',
  },
  {
    icon: Frame,
    title: 'Window Pulling',
    description: 'PhotoEnhance AI detects windows and applies a precise mask to reveal a clear view of the outside. This ensures interiors and exteriors are both visible with perfect clarity.',
    gradient: 'from-blue-500 to-cyan-500',
    beforeImage: '/features/window-before.png',
    afterImage: '/features/window-after.png',
  },
  {
    icon: Cloud,
    title: 'Sky Replacement',
    description: 'Automatically transform overcast skies into bright skies for a more inviting look. Instantly boost the appeal and clarity of every image with natural-looking skies.',
    gradient: 'from-sky-500 to-blue-500',
    beforeImage: '/features/sky-before.jpg',
    afterImage: '/features/sky-after.JPG',
  },
  {
    icon: Palette,
    title: 'White Balance',
    description: 'White balance is adjusted automatically to perfectly reflect natural colors, by identifying what should be white in each image. This results in images with consistent, accurate color tones.',
    gradient: 'from-purple-500 to-pink-500',
    beforeImage: '/features/white-balance-before.png',
    afterImage: '/features/white-balance-after.png',
  },
  {
    icon: Maximize,
    title: 'Perspective Correction',
    description: 'Perfectly straighten your images for a balanced, representative view. Both internals and externals will appear naturally aligned and professionally edited.',
    gradient: 'from-green-500 to-emerald-500',
    beforeImage: '/features/perspective-before.jpeg',
    afterImage: '/features/perspective-after.jpeg',
  },
  {
    icon: Lightbulb,
    title: 'Image Relighting',
    description: 'Image relighting adjusts brightness, highlights, and shadows to create a well-lit, dynamic image. The result is a more visually engaging image with well-balanced exposure.',
    gradient: 'from-yellow-500 to-orange-500',
    beforeImage: '/features/relighting-before.png',
    afterImage: '/features/relighting-after.png',
  },
  {
    icon: Wand2,
    title: 'RAW Support',
    description: 'Upload RAW files directly, capturing all the details and information without the need for file conversion. This streamlines your workflow, making the process as simple and efficient as possible.',
    gradient: 'from-indigo-500 to-purple-500',
    beforeImage: '/features/raw-before.png',
    afterImage: '/features/raw-after.png',
  },
  {
    icon: Lock,
    title: 'Auto Privacy',
    description: 'Auto privacy automatically blurs sensitive details like license plates and family portraits, ensuring privacy for your images. Protect personal information without compromising visual quality.',
    gradient: 'from-red-500 to-pink-500',
    beforeImage: '/features/privacy-before.png',
    afterImage: '/features/privacy-after.png',
  },
  {
    icon: Droplet,
    title: 'Color Correction',
    description: 'Intelligently adjust different areas of an image for perfect color correction. Rather than broad adjustments, each area is precisely calibrated to achieve a natural, well-balanced result.',
    gradient: 'from-cyan-500 to-teal-500',
    beforeImage: '/features/color-before.jpg',
    afterImage: '/features/color-after.jpg',
  },
  {
    icon: Scan,
    title: '360 Enhancements',
    description: 'Take your virtual tours to the next level. Add a touch of AI photo editing magic to your 360s.',
    gradient: 'from-violet-500 to-purple-500',
    beforeImage: '/features/360-before.jpeg',
    afterImage: '/features/360-after.jpeg',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Powerful AI Features
          </h2>
          <p className="text-xl text-text-secondary">
            See the dramatic difference our AI makes. Drag the slider to compare before and after.
          </p>
        </div>

        {/* Features grid - 3 columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="bg-surface hover:shadow-xl transition-shadow duration-300 p-4 border-border"
            >
              {/* Image comparison slider with padding and rounded corners */}
              <div className="w-full mb-3 rounded-xl overflow-hidden border-2 border-border">
                <ReactCompareSlider
                  itemOne={
                    <ReactCompareSliderImage
                      src={feature.beforeImage}
                      alt="Before"
                      style={{ objectFit: 'cover' }}
                    />
                  }
                  itemTwo={
                    <ReactCompareSliderImage
                      src={feature.afterImage}
                      alt="After"
                      style={{ objectFit: 'cover' }}
                    />
                  }
                  position={50}
                  className="aspect-[4/3]"
                />
              </div>

              {/* Feature content below image */}
              <div>
                <h3 className="text-2xl font-bold mb-3 text-text-primary">
                  {feature.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <a
            href="/editor"
            className="text-text-primary hover:text-accent-hover font-semibold inline-flex items-center gap-2 group text-lg"
          >
            Try it for free
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
