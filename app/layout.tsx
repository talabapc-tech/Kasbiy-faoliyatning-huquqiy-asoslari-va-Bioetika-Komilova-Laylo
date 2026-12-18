import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/Store";
import { Shell } from "@/components/Shell";
import { PROJECT } from "@/lib/project";
import appData from "@/lib/appdata.json";
import type { AppData } from "@/lib/types";

export const metadata: Metadata = {
  title: PROJECT.title,
  description: PROJECT.description,
  icons: { icon: PROJECT.favicon },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: PROJECT.forceLight
    ? PROJECT.themeLight
    : [
        { media: "(prefers-color-scheme: light)", color: PROJECT.themeLight },
        { media: "(prefers-color-scheme: dark)", color: "#000000" },
      ],
};

const INIT = `try{var p=${JSON.stringify(PROJECT.ls)},g=function(k,d){var v=localStorage.getItem(p+k);return v==null?d:JSON.parse(v)},r=document.documentElement;r.setAttribute('data-theme',${PROJECT.forceLight ? "'light'" : "g('theme','auto')"});r.setAttribute('data-sb',g('sbMini',false)?'mini':'full');r.style.setProperty('--fs',String({sm:.9,md:1,lg:1.12,xl:1.24}[g('fs','md')]||1))}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" data-theme={PROJECT.forceLight ? "light" : "auto"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT }} />
      </head>
      <body>
        <StoreProvider app={appData as unknown as AppData}>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
