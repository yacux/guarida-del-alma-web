export interface NavLink {
  label: string;
  href: string;
}

export const PUBLIC_NAVIGATION: NavLink[] = [
  {
    label: "Sesiones",
    href: "/sesiones",
  },
  {
    label: "Productos",
    href: "/productos",
  },
];
