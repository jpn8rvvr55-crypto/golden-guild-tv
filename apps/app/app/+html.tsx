import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';
import { motionCss } from '../src/motionCss';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>Golden Guild</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@600;700&display=swap"
          rel="stylesheet"
        />
        <ScrollViewStyleReset />
        <style id="gg-motion" dangerouslySetInnerHTML={{ __html: motionCss }} />
      </head>
      <body style={{ margin: 0, backgroundColor: '#001D42' }}>{children}</body>
    </html>
  );
}
