export const attendanceLabel = "Attendance";
export const AttendanceHref = "/admin/attendance";

export const SummarizeLabel = "Summarize Record";
export const SummarizeHref = "/admin/attendance/summarize";
export const attendanceDetailLabel = "Attendance Details";
export const attendanceDetailHref = (
  employeeId: string | number,
  date: string
) => `/admin/attendance/${employeeId}?date=${date}`;

export const projectLabel = "Project List";
export const projectHref = "/admin/project";

export const ClientLabel = "Client List";
export const clientHref = "/admin/client";

export const siteLabel = "Site List";
export const siteHref = "/admin/site";

export const circleLabel = "Circle List";
export const circleHref = "/admin/circle";

export const assignTaskLabel = "Assign Task";
export const assignTaskHref = "/admin/assigntask";

export const addTaskLabel = "Add Task";
export const addTaskHref = "/admin/assigntask/add";

export const userLabel = "Users";
export const userHref = "/admin/users";

export const roleLabel = "Roles";
export const roleHref = "/admin/userroles";

export const addEmployeeLabel = "Add Employee";
export const addEmployeeHref = "/admin/add";

export const createRoleLabel = "Create Role";
export const createRoleHref = "/admin/createroles";

export const editRoleLabel = "Edit Role";
export const editRoleHref = (roleData: {
  id?: number | null;
  role_name: string;
  description: string;
  features: Array<{
    feature_name: string;
    access_levels: Array<{ access: string }>;
  }>;
}) => `/admin/createroles?role=${encodeURIComponent(JSON.stringify(roleData))}`;

export const reimbursementLabel = "Reburisment List";
export const reburismentHref = "/admin/reimbursement";

export const poTabelLabel = "PO List";
export const poTabelHref = "/admin/po/PoTable";

export const poFormLabel = "PO Form";
export const poFormHref = "/admin/po/PoForm";

export const projectCreationLabel = "Project Creation";
export const projectCreationHref = "/admin/type";

export const reburismentSummaryLabel = "Summary";
export const reburismentSummaryHref = "/admin/reimbursement/summary";

export const dprLabel="DPR";
export const dprHref="/admin/workdone";

export const wccLabel="WCC";
export const wccHref="/admin/WCC";