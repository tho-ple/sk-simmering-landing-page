import { ReactNode } from "react";

type Props = {
  children?: ReactNode;
};

export function PostTitle({ children }: Props) {
  return (
    <h1 className="font-serif text-[clamp(40px,6vw,80px)] font-bold tracking-[-0.02em] leading-[1.02] mb-12 [text-wrap:balance]">
      {children}
    </h1>
  );
}
