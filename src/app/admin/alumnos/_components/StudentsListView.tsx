// ============================================================
// src/app/admin/alumnos/_components/StudentsListView.tsx
//
// Listado de alumnas con búsqueda y (solo para Hebe) filtro por matrícula.
// Presentacional: recibe todo ya resuelto. El formulario es un GET: no
// necesita JavaScript y la búsqueda queda en la URL (se puede compartir).
// ============================================================
import Link from "next/link";
import type {
  StudentDirectoryEntry,
  StudentEnrollmentFilter,
} from "@/core/entities/StudentDirectory";

interface StudentsListViewProps {
  entries: StudentDirectoryEntry[];
  /** Hebe ve el filtro y las etiquetas de matrícula; el profesor no. */
  isAdmin: boolean;
  search: string;
  filter: StudentEnrollmentFilter;
}

const FILTER_PARAM: Record<StudentEnrollmentFilter, string> = {
  all: "todos",
  with: "con",
  without: "sin",
};

// Hora argentina: el servidor corre en UTC.
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

export function StudentsListView({
  entries,
  isAdmin,
  search,
  filter,
}: StudentsListViewProps) {
  const hasFilters = search.trim() !== "" || filter !== "all";

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-xl font-semibold text-white">Alumnas</h1>
        <p className="mt-1 text-sm text-white/50">
          {isAdmin
            ? "Todas las alumnas registradas, tengan o no una matrícula."
            : "Ves únicamente a las alumnas que cursan tus productos."}
        </p>
      </div>

      <form method="get" action="/admin/alumnos" className="flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          defaultValue={search}
          placeholder="Buscar por nombre o email"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 p-2.5 text-sm text-white placeholder:text-white/25 focus:border-guarida-violet/50 focus:outline-none"
        />

        {isAdmin && (
          <select
            name="matricula"
            defaultValue={FILTER_PARAM[filter]}
            aria-label="Filtrar por matrícula"
            className="rounded-lg border border-white/10 bg-black/20 p-2.5 text-sm text-white focus:border-guarida-violet/50 focus:outline-none"
          >
            <option value="todos">Todas</option>
            <option value="con">Con matrícula</option>
            <option value="sin">Sin matrícula</option>
          </select>
        )}

        <button
          type="submit"
          className="rounded-lg bg-guarida-violet px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Buscar
        </button>

        {hasFilters && (
          <Link
            href="/admin/alumnos"
            className="rounded-lg px-3 py-2.5 text-sm text-white/60 transition-colors hover:text-white"
          >
            Limpiar
          </Link>
        )}
      </form>

      <p className="text-xs text-white/40">
        {entries.length} {entries.length === 1 ? "alumna" : "alumnas"}
      </p>

      <div className="flex flex-col gap-2">
        {entries.length === 0 && (
          <p className="text-sm text-white/40">
            {hasFilters
              ? "No hay alumnas que coincidan con la búsqueda."
              : "Todavía no hay alumnas para mostrar."}
          </p>
        )}

        {entries.map(({ profile, hasEnrollment }) => (
          <Link
            key={profile.id}
            href={`/admin/alumnos/${profile.id}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-guarida-dark-violet p-4 transition-all hover:border-white/15"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {profile.username}
              </p>
              <p className="truncate text-xs text-white/40">{profile.email}</p>
              <p className="text-xs text-white/30">
                Registrada el {formatDate(profile.createdAt)}
              </p>
            </div>

            {isAdmin && hasEnrollment !== null && (
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                  hasEnrollment
                    ? "bg-guarida-sky/10 text-guarida-sky"
                    : "bg-amber-400/10 text-amber-300"
                }`}
              >
                {hasEnrollment ? "Con matrícula" : "Sin matrícula"}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
