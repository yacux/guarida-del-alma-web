// src/core/auth/rolePermissions.ts
import { Permission } from "./permission";
import type { UserRole } from "@/core/entities/shared";

// Tabla rol → permisos. Si se agrega un rol a UserRole, TypeScript obliga a
// agregar su entrada acá.
//
// 'professor': equivale a admin SALVO lo que no se puede acotar por producto
// (productos, matrículas/asignar, pagos, usuarios). El alcance por producto lo
// decide RLS (professor_products): estos permisos solo abren las pantallas y
// acciones; los datos de productos ajenos siguen sin llegar.
const rolePermissions: Record<UserRole, Permission[]> = {
  admin: Object.values(Permission), // admin tiene todo

  professor: [
    Permission.ViewAdminDashboard,
    Permission.ReviewAssignments,
    Permission.ManageAnnouncements,
  ],

  student: [
    Permission.ViewProducts,
    Permission.SubmitAssignments,
    Permission.ViewOwnEnrollments,
    Permission.BookSessions,
  ],
};

export { rolePermissions };
