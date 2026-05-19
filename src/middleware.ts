import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";

const protectedRoutes = [
  "/dashboard",
  "/importar",
  "/clientes",
  "/parcelas",
  "/extratos",
  "/receitas-nao-identificadas",
  "/conciliacao",
  "/relatorios",
  "/configuracoes",
  "/onboarding",
  "/clients",
  "/settings",
];

const authRoutes = ["/login", "/register", "/forgot-password"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r));
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));

  if (pathname.startsWith("/clients")) {
    return NextResponse.redirect(new URL(pathname.replace("/clients", "/clientes"), request.url));
  }

  if (isDemoMode()) {
    const demoCookie = request.cookies.get("guerra_demo_auth");
    const isLoggedIn = demoCookie?.value === "true";

    if (isProtected && !isLoggedIn) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (isAuthRoute && isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  const { updateSession } = await import("@/lib/supabase/middleware");
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
