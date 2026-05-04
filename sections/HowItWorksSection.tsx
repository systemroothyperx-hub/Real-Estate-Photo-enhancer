import { Card } from '@/components/ui/card';
import { Upload, Settings, Download } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload Your Images',
    description: 'Drag and drop your photos or select them from your device. Support for JPEG, PNG, and RAW formats.',
    color: 'purple',
  },
  {
    number: '02',
    icon: Settings,
    title: 'AI Enhancement',
    description: 'Our AI automatically detects and applies the perfect enhancements. Or customize settings to your preference.',
    color: 'blue',
  },
  {
    number: '03',
    icon: Download,
    title: 'Download & Share',
    description: 'Get your professionally enhanced photos in seconds. Download individually or in bulk.',
    color: 'indigo',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-surface">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-text-primary">
            How It Works
          </h2>
          <p className="text-xl text-text-secondary">
            Transform your photos in three simple steps. No technical expertise required.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
          {/* Connection lines (hidden on mobile) */}
          <div className="hidden md:block absolute top-1/4 left-1/3 right-1/3 h-0.5 bg-border -z-0" />
          
          {steps.map((step, index) => (
            <Card
              key={index}
              className="relative p-8 text-center hover:shadow-xl transition-all duration-300 bg-card z-10 border-2 border-border hover:border-accent"
            >
              {/* Step number */}
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold shadow-lg">
                  {step.number}
                </div>
              </div>

              {/* Icon */}
              <div className="mt-4 mb-6 flex justify-center">
                <div className="inline-flex p-4 rounded-2xl bg-secondary">
                  <step.icon className="w-8 h-8 text-text-primary" />
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold mb-3 text-text-primary">
                {step.title}
              </h3>
              <p className="text-text-secondary leading-relaxed">
                {step.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
