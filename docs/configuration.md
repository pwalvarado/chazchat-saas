# Configuration

This section details the project's configuration files and settings.

## `next.config.js`

This file configures Next.js. It includes a webpack configuration to ignore warnings from the `punycode` module.

```javascript
// next.config.js
module.exports = {
  webpack: (config, { isServer }) => {
    config.ignoreWarnings = [
      { module: /node_modules\/punycode/ }
    ];
    return config;
  },
}
```

## `next.config.ts`

This file also configures Next.js, specifically setting up security headers for all routes.

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-XSS-Protection', value: '1; mode=block' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      ],
    },
  ],
};

export default nextConfig;
```

## `tailwind.config.ts`

This file configures Tailwind CSS, including dark mode settings, content sources, and custom theme extensions (colors and box shadows).

```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss";

export default {
  darkMode: 'media',
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: { /* ... color definitions ... */ },
      boxShadow: { /* ... box shadow definitions ... */ }
    },
  },
  plugins: [],
} satisfies Config;
```

## `config/api.ts`

This file defines API endpoints and base URLs for the application, using environment variables for dynamic configuration.

```typescript
// config/api.ts
export const API_CONFIG = {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
    wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080',
    endpoints: {
      health: '/',
      hello: '/api/v1/hello',
      ws: '/ws',
      processVoice: '/process-voice',
      setTimer: '/set-timer',
    },
  } as const;

export const getWsUrl = () => `${API_CONFIG.wsUrl}${API_CONFIG.endpoints.ws}`;
export const getApiUrl = (endpoint: keyof typeof API_CONFIG.endpoints) =>
  `${API_CONFIG.baseUrl}${API_CONFIG.endpoints[endpoint]}`;