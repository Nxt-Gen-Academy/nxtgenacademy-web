"use client";

import { useMemo, useState } from "react";
import {
  useBulkToggleStudentStatusMutation,
  useDeleteUserMutation,
  useToggleStudentStatusMutation,
  useUpdateUserRoleMutation,
} from "../hooks/useAdminQueries";
import DeleteUserDialog from "./DeleteUserDialog";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Loader2,
  MoreHorizontal,
  Search,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserCheck,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminStudentRow } from "./types";

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  if (!source) return "NA";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export default function StudentDataTable({
  students,
  currentAdminId,
  searchQuery,
  onSearchChange,
}: {
  students: AdminStudentRow[];
  currentAdminId: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}) {
  const [roleFilter, setRoleFilter] = useState<"all" | "student" | "admin">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "pending" | "suspended"
  >("all");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [inspectedUser, setInspectedUser] = useState<AdminStudentRow | null>(
    null
  );
  const [userToDelete, setUserToDelete] = useState<AdminStudentRow | null>(
    null
  );
  const toggleStatusMutation = useToggleStudentStatusMutation();
  const bulkToggleStatusMutation = useBulkToggleStudentStatusMutation();
  const updateRoleMutation = useUpdateUserRoleMutation();
  const deleteUserMutation = useDeleteUserMutation();
  const isBulkUpdating = bulkToggleStatusMutation.isPending;

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((row) => {
      if (roleFilter !== "all" && row.role !== roleFilter) return false;
      if (statusFilter === "active" && (!row.active || !row.emailConfirmed)) {
        return false;
      }
      if (statusFilter === "pending" && (!row.active || row.emailConfirmed)) {
        return false;
      }
      if (statusFilter === "suspended" && row.active) return false;
      if (q) {
        const matches =
          row.fullName.toLowerCase().includes(q) ||
          row.email.toLowerCase().includes(q) ||
          (row.targetRole ?? "").toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [students, searchQuery, roleFilter, statusFilter]);

  const handleToggleSingle = async (row: AdminStudentRow) => {
    setUpdatingId(row.userId);
    try {
      const nextActive = !row.active;
      await toggleStatusMutation.mutateAsync({
        userId: row.userId,
        active: nextActive,
      });
      toast.success(
        nextActive
          ? `${row.fullName || row.email} reactivated.`
          : `${row.fullName || row.email} suspended.`
      );
      if (inspectedUser?.userId === row.userId) {
        setInspectedUser({ ...row, active: nextActive });
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update student status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleRole = async (row: AdminStudentRow) => {
    setUpdatingId(row.userId);
    try {
      const nextRole = row.role === "admin" ? "student" : "admin";
      await updateRoleMutation.mutateAsync({
        userId: row.userId,
        role: nextRole,
      });
      toast.success(
        nextRole === "admin"
          ? `${row.fullName || row.email} promoted to Admin.`
          : `${row.fullName || row.email} changed to Student.`
      );
      if (inspectedUser?.userId === row.userId) {
        setInspectedUser({ ...row, role: nextRole });
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user role."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async (row: AdminStudentRow) => {
    setUpdatingId(row.userId);
    try {
      await deleteUserMutation.mutateAsync(row.userId);
      toast.success(`${row.fullName || row.email} permanently deleted.`);
      if (inspectedUser?.userId === row.userId) {
        setInspectedUser(null);
      }
      setUserToDelete(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete user."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: ColumnDef<AdminStudentRow>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(Boolean(value))
            }
            aria-label="Select all"
            className="cursor-pointer"
          />
        ),
        cell: ({ row }) => {
          const isProtected =
            row.original.role === "admin" ||
            row.original.userId === currentAdminId;
          return (
            <Checkbox
              checked={row.getIsSelected()}
              disabled={isProtected}
              onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
              aria-label={`Select ${row.original.fullName}`}
              className="cursor-pointer"
            />
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "fullName",
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Student
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <button
              type="button"
              onClick={() => setInspectedUser(item)}
              className="flex items-center gap-3 text-left group cursor-pointer"
            >
              <Avatar className="h-8 w-8 border border-border/70">
                {item.avatarUrl && (
                  <AvatarImage src={item.avatarUrl} alt={item.fullName} />
                )}
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {getInitials(item.fullName, item.email)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                  {item.fullName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.email || item.userId}
                </p>
              </div>
            </button>
          );
        },
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => {
          const isAdmin = row.original.role === "admin";
          return (
            <Badge
              variant={isAdmin ? "default" : "secondary"}
              className="text-[11px] font-medium capitalize rounded-full px-2.5"
            >
              {isAdmin && <ShieldCheck className="h-3 w-3 mr-1" />}
              {row.original.role}
            </Badge>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original;
          if (!item.active) {
            return (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
                <XCircle className="h-3.5 w-3.5" />
                Suspended
              </span>
            );
          }
          if (!item.emailConfirmed) {
            return (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                <Clock className="h-3.5 w-3.5" />
                Invite Pending
              </span>
            );
          }
          return (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active
            </span>
          );
        },
      },
      {
        accessorKey: "targetRole",
        header: "Target Role",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.targetRole || "—"}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatShortDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const item = row.original;
          const isSelf = item.userId === currentAdminId;
          const isProtectedStatus = item.role === "admin" || isSelf;
          const isUpdating = updatingId === item.userId;

          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                    />
                  }
                >
                  {isUpdating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MoreHorizontal className="h-4 w-4" />
                  )}
                  <span className="sr-only">Open actions</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    onClick={() => setInspectedUser(item)}
                    className="cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5 mr-2" />
                    View details
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      navigator.clipboard?.writeText(item.email);
                      toast.success("Email copied");
                    }}
                    className="cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 mr-2" />
                    Copy email
                  </DropdownMenuItem>
                  {!isSelf && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleToggleRole(item)}
                        className="cursor-pointer"
                      >
                        {item.role === "admin" ? (
                          <>
                            <ShieldOff className="h-3.5 w-3.5 mr-2" />
                            Remove Admin
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-3.5 w-3.5 mr-2 text-primary" />
                            Make Admin
                          </>
                        )}
                      </DropdownMenuItem>
                      {!isProtectedStatus && (
                        <DropdownMenuItem
                          onClick={() => handleToggleSingle(item)}
                          className={
                            item.active
                              ? "text-destructive focus:text-destructive cursor-pointer"
                              : "text-primary focus:text-primary cursor-pointer"
                          }
                        >
                          {item.active ? (
                            <>
                              <UserX className="h-3.5 w-3.5 mr-2" />
                              Suspend access
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5 mr-2" />
                              Reactivate access
                            </>
                          )}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => setUserToDelete(item)}
                        className="text-destructive focus:text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Delete user
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [currentAdminId, updatingId]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    getRowId: (row) => row.userId,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: (row) =>
      row.original.role !== "admin" && row.original.userId !== currentAdminId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  const selectedRows = table.getSelectedRowModel().rows;
  const hasFilters =
    roleFilter !== "all" || statusFilter !== "all" || searchQuery.trim() !== "";

  const handleBulkStatus = async (nextActive: boolean) => {
    if (selectedRows.length === 0) return;
    try {
      await bulkToggleStatusMutation.mutateAsync({
        userIds: selectedRows.map((r) => r.original.userId),
        active: nextActive,
      });
      toast.success(
        `${selectedRows.length} student${selectedRows.length > 1 ? "s" : ""} ${
          nextActive ? "reactivated" : "suspended"
        }.`
      );
      setRowSelection({});
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Bulk status update failed."
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Pill Filter Bar (inspired by reference) */}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={roleFilter}
          onValueChange={(v) =>
            setRoleFilter(v as "all" | "student" | "admin")
          }
        >
          <SelectTrigger className="h-8 w-auto min-w-[115px] rounded-full border-border bg-card px-3 text-xs font-medium">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="student">Students</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(v) =>
            setStatusFilter(v as "all" | "active" | "pending" | "suspended")
          }
        >
          <SelectTrigger className="h-8 w-auto min-w-[130px] rounded-full border-border bg-card px-3 text-xs font-medium">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Invite Pending</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>

        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by name, email, role..."
            className="h-8 rounded-full border-border bg-card pl-8 text-xs"
          />
        </div>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setRoleFilter("all");
              setStatusFilter("all");
              onSearchChange("");
            }}
            className="h-8 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Reset
          </Button>
        )}
      </div>

      {/* shadcn DataTable */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-muted/30 hover:bg-muted/30"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-xs">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="hover:bg-muted/40"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-28 text-center text-sm text-muted-foreground"
                >
                  No matching accounts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        {table.getPageCount() > 1 && (
          <div className="flex items-center justify-between border-t border-border/70 px-4 py-2.5 text-xs text-muted-foreground">
            <span>
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()} ({filteredData.length} accounts)
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="h-7 px-2.5 text-xs cursor-pointer"
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="h-7 px-2.5 text-xs cursor-pointer"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Bulk Action Bar */}
      {selectedRows.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 flex items-center gap-2 rounded-2xl bg-foreground px-4 py-2 text-xs text-background shadow-xl">
          <button
            type="button"
            onClick={() => setRowSelection({})}
            aria-label="Clear selection"
            className="rounded-md p-1 hover:bg-background/15 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <span className="font-medium pr-2 border-r border-background/20">
            Selected: {selectedRows.length}
          </span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={isBulkUpdating}
            onClick={() => handleBulkStatus(false)}
            className="h-7 px-2.5 text-xs text-background hover:bg-background/15 hover:text-background cursor-pointer"
          >
            <UserX className="h-3.5 w-3.5 mr-1.5" />
            Suspend
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={isBulkUpdating}
            onClick={() => handleBulkStatus(true)}
            className="h-7 px-2.5 text-xs text-background hover:bg-background/15 hover:text-background cursor-pointer"
          >
            <UserCheck className="h-3.5 w-3.5 mr-1.5" />
            Reactivate
          </Button>
        </div>
      )}

      {/* Student Detail Modal */}
      <Dialog
        open={Boolean(inspectedUser)}
        onOpenChange={(open) => {
          if (!open) setInspectedUser(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          {inspectedUser && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 border border-border">
                    {inspectedUser.avatarUrl && (
                      <AvatarImage
                        src={inspectedUser.avatarUrl}
                        alt={inspectedUser.fullName}
                      />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {getInitials(inspectedUser.fullName, inspectedUser.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="font-heading text-lg font-medium">
                      {inspectedUser.fullName}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      {inspectedUser.email}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/80 bg-muted/30 p-3.5 text-xs">
                <div>
                  <p className="text-muted-foreground">Role</p>
                  <p className="mt-0.5 font-medium capitalize">
                    {inspectedUser.role}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Access Status</p>
                  <p className="mt-0.5 font-medium">
                    {!inspectedUser.active
                      ? "Suspended"
                      : inspectedUser.emailConfirmed
                        ? "Active"
                        : "Invite Pending"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Target Role</p>
                  <p className="mt-0.5 font-medium">
                    {inspectedUser.targetRole || "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Domain</p>
                  <p className="mt-0.5 font-medium">
                    {inspectedUser.domain || "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Joined</p>
                  <p className="mt-0.5 font-medium">
                    {formatShortDate(inspectedUser.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Last Sign In</p>
                  <p className="mt-0.5 font-medium">
                    {inspectedUser.lastSignInAt
                      ? formatShortDate(inspectedUser.lastSignInAt)
                      : "Never"}
                  </p>
                </div>
              </div>

              {inspectedUser.userId !== currentAdminId && (
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={updatingId === inspectedUser.userId}
                    onClick={() => handleToggleRole(inspectedUser)}
                    className="text-xs cursor-pointer"
                  >
                    {updatingId === inspectedUser.userId ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : inspectedUser.role === "admin" ? (
                      <ShieldOff className="h-3.5 w-3.5 mr-1.5" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5 mr-1.5 text-primary" />
                    )}
                    {inspectedUser.role === "admin"
                      ? "Remove Admin"
                      : "Make Admin"}
                  </Button>

                  {inspectedUser.role !== "admin" && (
                    <Button
                      type="button"
                      variant={inspectedUser.active ? "destructive" : "default"}
                      size="sm"
                      disabled={updatingId === inspectedUser.userId}
                      onClick={() => handleToggleSingle(inspectedUser)}
                      className="text-xs cursor-pointer"
                    >
                      {updatingId === inspectedUser.userId ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                      ) : inspectedUser.active ? (
                        <UserX className="h-3.5 w-3.5 mr-1.5" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5 mr-1.5" />
                      )}
                      {inspectedUser.active
                        ? "Suspend Student"
                        : "Reactivate Student"}
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={updatingId === inspectedUser.userId}
                    onClick={() => setUserToDelete(inspectedUser)}
                    className="text-xs cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Delete User
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      <DeleteUserDialog
        user={userToDelete}
        isDeleting={deleteUserMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setUserToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
