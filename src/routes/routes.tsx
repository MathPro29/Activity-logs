import type { ReactNode } from "react";
import { ROUTES, PERMISSIONS } from "@/constants";
import {
  DashboardPage,
  UsersPage,
  ForbiddenPage,
  AuditLogsPage,
  LogsExplorePage,
  ProductCreatePage,
  Connections,
} from "@/pages";

/**
 * Route item config
 * เน€เธเธดเนเธกเธซเธเนเธฒเนเธซเธกเน = เน€เธเธดเนเธก 1 entry เธ—เธตเนเธเธตเน + เธชเธฃเนเธฒเธ page component
 */
export interface RouteConfig {
  /** path เธเธญเธ route */
  path: string;
  /** page component เธ—เธตเนเธเธฐ render */
  element: ReactNode;
  /** permissions เธ—เธตเนเธ•เนเธญเธเธกเธต (undefined เธซเธฃเธทเธญ [] = เธ—เธธเธ role เน€เธเนเธฒเนเธ”เน เนเธเน login) */
  requiredPermissions?: string[];
  /** เธ•เนเธญเธเธกเธต permission เธ—เธธเธ เธ•เธฑเธง (default: false) */
  requireAll?: boolean;
  /** Platform roles that are not allowed to open this route. */
  forbiddenRoles?: string[];
}

/**
 * Admin Routes - เธซเธเนเธฒเธ—เธตเนเนเธเน AdminLayout (sidebar + header)
 *
 * เธงเธดเธเธตเน€เธเธดเนเธกเธซเธเนเธฒเนเธซเธกเน:
 * 1. เธชเธฃเนเธฒเธ page component เนเธ src/pages/
 * 2. เน€เธเธดเนเธก route config เธ—เธตเนเธเธตเน
 * 3. เน€เธเธดเนเธก menu config เธ—เธตเน src/routes/menu.tsx (เธ–เนเธฒเธ•เนเธญเธเธเธฒเธฃเนเธชเธ”เธเนเธ sidebar)
 * 4. เน€เธเธดเนเธก permission key เธ—เธตเน src/constants/index.ts
 */
export const adminRoutes: RouteConfig[] = [
  {
    path: ROUTES.DASHBOARD,
    element: <DashboardPage />,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    path: ROUTES.USERS,
    element: <UsersPage />,
    requiredPermissions: [PERMISSIONS.USER_VIEW],
    forbiddenRoles: ["user"],
  },
  // TODO: เน€เธเธดเนเธกเธซเธเนเธฒเนเธเธญเธเธฒเธเธ•
  // {
  //   path: ROUTES.ROLES,
  //   element: <RolesPage />,
  //   requiredPermissions: [PERMISSIONS.ROLE_VIEW],
  // },
  {
    path: ROUTES.LOGS_EXPLORE,
    element: <LogsExplorePage />,
  },
  {
    path: ROUTES.AUDIT_LOGS,
    element: <AuditLogsPage />,
  },
  {
    path: ROUTES.PRODUCTS,
    element: <ProductCreatePage />,
    forbiddenRoles: ["user"],
  },
  {
    path: ROUTES.FORBIDDEN,
    element: <ForbiddenPage />,
  },
  {
    path: ROUTES.CONNECTIONS,
    element: <Connections />,
    forbiddenRoles: ["user"],
  },
];
