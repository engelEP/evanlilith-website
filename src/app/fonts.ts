import { Figtree, Fredoka } from "next/font/google";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-fredoka",
});

export const fontVariables = `${figtree.variable} ${fredoka.variable}`;
