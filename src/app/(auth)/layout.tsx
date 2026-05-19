import { Logo } from "@/components/branding/logo";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative bg-surface-elevated border-r border-surface-border overflow-hidden">
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="relative z-10 flex flex-col justify-between p-12">
          <Link href="/">
            <Logo size="lg" />
          </Link>
          <div>
            <blockquote className="text-2xl font-medium text-graphite-200 leading-relaxed">
              &ldquo;Finalmente um CRM financeiro que parece produto de série A.&rdquo;
            </blockquote>
            <p className="mt-4 text-graphite-500">— Founders que usam Guerra Finance</p>
          </div>
          <p className="text-xs text-graphite-600">
            Segurança enterprise · LGPD ready · Criptografia em trânsito
          </p>
        </div>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12">
        <div className="lg:hidden mb-8">
          <Link href="/">
            <Logo />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
