# PhotoEnhance AI 🚀

An AI-powered photo enhancement platform for real estate photography, built with Next.js 15, React 19, and modern web technologies.

## ✨ Features

- 🎨 **Modern UI** - Beautiful interface with Tailwind CSS v4 and shadcn/ui
- 📤 **Drag & Drop Upload** - Intuitive file upload with react-dropzone
- 🔄 **Real-time Processing** - Track image enhancement progress
- 🎯 **Multiple Enhancements** - HDR merging, window pulling, sky replacement, and more
- 📊 **State Management** - Efficient state handling with Zustand
- 🔌 **API Integration** - Ready for backend integration with Axios and TanStack Query
- 🎭 **Image Cropping** - Built-in image cropping with react-image-crop
- 🌐 **TypeScript** - Fully typed for better developer experience

## 🛠️ Tech Stack

### Core
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **UI Library**: React 19

### Styling
- **CSS Framework**: Tailwind CSS v4
- **Components**: shadcn/ui
- **Fonts**: Geist Sans & Geist Mono

### State & Data Management
- **Client State**: Zustand
- **Server State**: TanStack Query (React Query v5)
- **HTTP Client**: Axios

### Image Handling
- **Upload**: react-dropzone
- **Cropping**: react-image-crop

### Code Quality
- **Linting**: ESLint
- **Type Checking**: TypeScript

## 📦 Project Structure

```
photo-enhance-ai/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── layout.tsx         # Root layout with providers
│   │   └── page.tsx           # Homepage
│   ├── components/            # React components
│   │   └── ui/               # shadcn/ui components
│   ├── hooks/                 # Custom React hooks
│   │   └── useImageQueries.ts # TanStack Query hooks
│   ├── providers/             # Context providers
│   │   └── QueryProvider.tsx  # React Query provider
│   ├── services/              # API services
│   │   └── api.ts            # Axios client & endpoints
│   ├── store/                 # Zustand stores
│   │   └── useImageStore.ts   # Image state management
│   ├── types/                 # TypeScript types
│   │   └── index.ts          # Global type definitions
│   ├── constants/             # App constants
│   │   └── index.ts          # Feature flags, configs
│   ├── utils/                 # Utility functions
│   └── lib/                   # Library configurations
│       └── utils.ts          # Helper utilities
├── public/                    # Static assets
├── .env.local.example        # Environment variables template
├── components.json           # shadcn/ui config
├── tailwind.config.ts        # Tailwind CSS config
├── tsconfig.json             # TypeScript config
└── package.json              # Dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or 20+
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   cd photo-enhance-ai
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and configure Autoenhance API settings:
   ```env
   AUTOENHANCE_API_URL=https://api.autoenhance.ai
   AUTOENHANCE_API_VERSION=2024-10-16
   AUTOENHANCE_API_KEY=your_api_key_here
   AUTOENHANCE_WEBHOOK_BASE_URL=https://your-public-domain.com
   AUTOENHANCE_WEBHOOK_AUTH_VALUE=your_webhook_secret
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📝 Available Scripts

```bash
# Development
pnpm dev          # Start dev server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint

# Component Management (shadcn/ui)
pnpm dlx shadcn@latest add [component-name]
```

## 🐳 Docker Compose

Run this app on a VPS with Docker:

1. Copy the env template:
   ```bash
   cp .env.vps.example .env.vps
   ```

2. Edit `.env.vps` and set at least:
   ```env
   REPLICATE_API_TOKEN=your_token
   NEXT_PUBLIC_APP_URL=http://YOUR_VPS_IP:3000
   AUTOENHANCE_WEBHOOK_BASE_URL=http://YOUR_VPS_IP:3000
   ```

3. Start the app:
   ```bash
   docker compose up -d --build
   ```

4. Open:
   ```text
   http://YOUR_VPS_IP:3000
   ```

To stop it:
```bash
docker compose down
```

## 🎨 Adding New shadcn/ui Components

```bash
pnpm dlx shadcn@latest add button
pnpm dlx shadcn@latest add card
pnpm dlx shadcn@latest add dialog
# etc...
```

## 🔧 Environment Variables

Create a `.env.local` file in the root directory:

```env
# Autoenhance API Configuration
AUTOENHANCE_API_URL=https://api.autoenhance.ai
AUTOENHANCE_API_VERSION=2024-10-16
AUTOENHANCE_API_KEY=your_api_key_here
AUTOENHANCE_WEBHOOK_BASE_URL=https://your-public-domain.com
AUTOENHANCE_WEBHOOK_AUTH_VALUE=your_webhook_secret
NEXT_PUBLIC_APP_NAME=PhotoEnhance AI
NEXT_PUBLIC_APP_URL=http://localhost:3000

# File Upload Limits
NEXT_PUBLIC_MAX_FILE_SIZE=52428800  # 50MB
NEXT_PUBLIC_MAX_FILES_COUNT=50

# Feature Flags
NEXT_PUBLIC_ENABLE_HDR=true
NEXT_PUBLIC_ENABLE_WINDOW_PULLING=true
NEXT_PUBLIC_ENABLE_SKY_REPLACEMENT=true
```

## 🏗️ State Management

### Zustand Store (Client State)

```typescript
import { useImageStore } from '@/store/useImageStore';

function MyComponent() {
  const images = useImageStore((state) => state.images);
  const addImages = useImageStore((state) => state.addImages);
  
  // Use the state and actions
}
```

### TanStack Query (Server State)

```typescript
import { useUploadImage, useUserImages } from '@/hooks/useImageQueries';

function MyComponent() {
  const { mutate: uploadImage } = useUploadImage();
  const { data: userImages } = useUserImages();
  
  // Use the hooks
}
```

## 📡 API Integration

The editor now integrates through server routes:
- `POST /api/autoenhance/process`
- `POST /api/autoenhance/webhook`
- `GET /api/autoenhance/status`
- `GET /api/autoenhance/enhanced`

This reduces direct Autoenhance API calls from the browser and allows webhook-driven status updates.

### Expected API Endpoints

- `POST /api/images/upload` - Upload and process image
- `GET /api/images` - Get user's images
- `GET /api/jobs/:jobId` - Get processing status
- `GET /api/images/:imageId` - Get processed image
- `DELETE /api/images/:imageId` - Delete image

## 🎯 Features Roadmap

- [x] Project setup with Next.js 15
- [x] Tailwind CSS v4 & shadcn/ui integration
- [x] State management with Zustand
- [x] API integration with TanStack Query
- [x] Image upload with react-dropzone
- [ ] Image cropping interface
- [ ] Before/After comparison slider
- [ ] User authentication
- [ ] Dashboard with image gallery
- [ ] Processing queue visualization
- [ ] Enhancement options panel
- [ ] Download processed images
- [ ] Subscription & billing integration

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [TanStack Query](https://tanstack.com/query)
- [Autoenhance.ai](https://autoenhance.ai/) - Inspiration

---

Built with ❤️ by the PhotoEnhance AI Team
