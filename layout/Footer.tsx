import { Sparkles, Github, Twitter, Linkedin } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-accent text-accent-foreground border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-accent-foreground p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-accent" />
              </div>
              <span className="text-xl font-bold">PhotoEnhance AI</span>
            </div>
            <p className="text-accent-foreground/60 mb-4 max-w-md">
              Professional AI-powered photo editing for real estate. Transform your property photos with instant HDR merging, window pulling, and more.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">
                <Github className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">
                <Linkedin className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-2">
              <li><Link href="#features" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Features</Link></li>
              <li><Link href="#pricing" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Pricing</Link></li>
              <li><Link href="/editor" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Try Free</Link></li>
              <li><Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">API</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              <li><Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">About</Link></li>
              <li><Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Blog</Link></li>
              <li><Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Careers</Link></li>
              <li><Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-accent-foreground/10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-accent-foreground/60 text-sm">
              © 2026 PhotoEnhance AI. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Privacy Policy</Link>
              <Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Terms of Service</Link>
              <Link href="#" className="text-accent-foreground/60 hover:text-accent-foreground transition-colors">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
