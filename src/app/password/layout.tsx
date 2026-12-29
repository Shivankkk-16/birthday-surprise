import type { Metadata } from "next";
import { passwordConfig } from "@/config/passwordConfig";

export const metadata: Metadata = {
  title: passwordConfig.pageTitle,
  description: passwordConfig.pageDescription,
};

export default function PasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
