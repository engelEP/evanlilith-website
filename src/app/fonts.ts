import { DynaPuff, Figtree } from "next/font/google";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

const dynaPuff = DynaPuff({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-dynapuff",
});

export const fontVariables = `${figtree.variable} ${dynaPuff.variable}`;
