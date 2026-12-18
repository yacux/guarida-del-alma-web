import Link from "next/link";
import Image from "next/image";
import MobileMenu from "./MobileMenu";
import { PUBLIC_NAVIGATION } from "@/shared/navigation/public-navigation";
import { Show, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { getAulaVirtualHref } from "@/shared/auth/aulaVirtualHref";

export default async function Header() {
  const { sessionClaims } = await auth();
  const aulaHref = getAulaVirtualHref(sessionClaims?.metadata?.role);
  return (
    <header className="bg-linear-to-b from-guarida-dark-violet/95 via-guarida-dark-violet/50 hover:via-guarida-dark-violet/51 via-40% to-transparent text-white pt-2 pb-3 flex fixed top-0 w-full z-50 transition-all transform duration-300">
      <div className="container-guarida mx-auto flex items-center justify-between">
        {/* LOGO */}
        <Link
          href="/"
          className="my-auto h-full flex items-center gap-2 mr-auto"
        >
          <Image
            src="/logoTerminado.png"
            alt="Logo"
            width={80}
            height={80}
            className="aspect-square h-19 w-19 sm:h-23 sm:w-23 rounded-full"
          />
          <span className="hidden text-2xl uppercase font-semibold font-spiritual text-guarida-violet">
            la guarida del alma
          </span>
        </Link>

        {/* NAVEGACIÓN DESKTOP */}
        <nav className="hidden lg:block">
          <ul className="flex items-center gap-6 text-lg">
            <li>
              <Link
                href={aulaHref}
                className="hover:text-guarida-sky transition"
              >
                Aula virtual
              </Link>
            </li>
            {PUBLIC_NAVIGATION.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="hover:text-guarida-sky transition"
                >
                  {link.label}
                </Link>
              </li>
            ))}

            {/* INTERSECCIÓN DE AUTENTICACIÓN */}

            {/* SI NO ESTÁ LOGUEADO */}
            <Show when="signed-out">
              <li>
                <Link
                  href="/login"
                  className="bg-guarida-fuchsia text-white w-13! h-13! rounded-full hover:bg-fuchsia-600 transition flex items-center justify-center shadow-lg hover:shadow-fuchsia-500/20"
                  aria-label="Ingresar a mi cuenta"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                    />
                  </svg>
                </Link>
              </li>
            </Show>

            {/* SI ESTÁ LOGUEADO */}
            <Show when="signed-in">
              <li className="flex items-center justify-center">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox:
                        "!w-14 !h-14 border-2 border-guarida-fuchsia shadow-lg hover:scale-105 transition",
                    },
                  }}
                />
              </li>
            </Show>
          </ul>
        </nav>

        {/* COMPONENTE CLIENTE PARA MÓVILES */}
        <MobileMenu aulaHref={aulaHref} />
      </div>
    </header>
  );
}
