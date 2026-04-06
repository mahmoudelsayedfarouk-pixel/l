"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Shield, UserCog, Check, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Database } from "@/lib/supabase/database.types";
import { AdminService } from "@/services/admin";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Profile = Database['public']['Tables']['profiles']['Row'];

export default function UsersManagementPage() {
    const [users, setUsers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        role: "student" as Profile['role'],
        permissions: {
            can_manage_candidates: false,
            can_manage_appeals: false,
            can_manage_settings: false,
            can_manage_users: false,
        }
    });
    const [currentUserRole, setCurrentUserRole] = useState<string>("");
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<Profile | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await AdminService.searchUsers(search);
            setUsers(data);
        } catch (error) {
            toast.error("فشل في تحميل المستخدمين");
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, [search]);

    useEffect(() => {
        const getCurrentUserRole = async () => {
            const { createClient } = await import("@/lib/supabase/client");
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await (supabase.from('profiles') as any)
                    .select('role')
                    .eq('id', user.id)
                    .single();
                setCurrentUserRole(data?.role || "");
            }
        };
        getCurrentUserRole();
    }, []);

    const handleEditClick = (user: Profile) => {
        setSelectedUser(user);
        setEditForm({
            role: user.role,
            permissions: (user.permissions as any) || {
                can_manage_candidates: false,
                can_manage_appeals: false,
                can_manage_settings: false,
                can_manage_users: false,
            }
        });
        setIsEditDialogOpen(true);
    };

    const handleUpdateUser = async () => {
        if (!selectedUser) return;

        try {
            await AdminService.updateUserAccess(
                selectedUser.id,
                editForm.role,
                editForm.permissions as any
            );
            toast.success("تم تحديث الصلاحيات بنجاح");
            setIsEditDialogOpen(false);
            fetchUsers();
        } catch (error) {
            toast.error("حدث خطأ أثناء التحديث");
        }
    };

    const handleDeleteClick = (user: Profile) => {
        setUserToDelete(user);
        setDeleteDialogOpen(true);
    };

    const handleDeleteUser = async () => {
        if (!userToDelete) return;
        setDeleting(true);
        try {
            await AdminService.deleteUser(userToDelete.id);
            toast.success("تم حذف العضو بنجاح");
            setDeleteDialogOpen(false);
            setUserToDelete(null);
            fetchUsers();
        } catch (error: any) {
            toast.error(error.message || "حدث خطأ أثناء الحذف");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-primary">إدارة الصلاحيات</h1>
                <p className="text-muted-foreground">تعيين الأدوار وتوزيع المهام على المسؤولين والمراجعين.</p>
            </div>

            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="البحث بالاسم أو الرقم القومي..."
                        className="pr-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Button onClick={fetchUsers}>بحث</Button>
            </div>

            <div className="bg-white rounded-md border shadow">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-right">الاسم</TableHead>
                            <TableHead className="text-right">الرقم القومي</TableHead>
                            <TableHead className="text-right">الدور</TableHead>
                            <TableHead className="text-right">الصلاحيات</TableHead>
                            <TableHead className="text-right">الإجراءات</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-10">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                                    لا يوجد مستخدمين مطابقين للبحث.
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.full_name}</TableCell>
                                    <TableCell>{user.national_id}</TableCell>
                                    <TableCell>
                                        <Badge variant={user.role === 'student' ? 'outline' : 'default'}>
                                            {user.role === 'super_admin' ? 'مدير نظام' :
                                                user.role === 'admin' ? 'مسؤول' :
                                                    user.role === 'moderator' ? 'مراجع' : 'طالب'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {user.role !== 'student' && Object.entries((user.permissions as any) || {}).map(([key, val]) => (
                                                val ? <Badge key={key} variant="secondary" className="text-[10px]">{key.replace('can_manage_', '')}</Badge> : null
                                            ))}
                                            {user.role === 'student' && <span className="text-xs text-muted-foreground">لا يوجد</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            <Button size="sm" variant="ghost" onClick={() => handleEditClick(user)}>
                                                <UserCog className="h-4 w-4" />
                                            </Button>
                                            {currentUserRole === 'super_admin' && user.role !== 'super_admin' && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    onClick={() => handleDeleteClick(user)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-primary" />
                            تعديل صلاحيات: {selectedUser?.full_name}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                        <div className="space-y-2">
                            <Label>الدور الوظيفي</Label>
                            <Select
                                value={editForm.role}
                                onValueChange={(v) => setEditForm(prev => ({ ...prev, role: v as any }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="اختر الدور" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="student">طالب</SelectItem>
                                    <SelectItem value="moderator">مراجع (Moderator)</SelectItem>
                                    <SelectItem value="admin">مسؤول (Admin)</SelectItem>
                                    <SelectItem value="super_admin">مدير نظام (Super Admin)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {editForm.role !== 'student' && (
                            <div className="space-y-4">
                                <Label className="text-base">توزيع الصلاحيات</Label>
                                <div className="grid gap-3 border p-4 rounded-lg bg-slate-50">
                                    <div className="flex items-center space-x-2 space-x-reverse">
                                        <Checkbox
                                            id="manage_candidates"
                                            checked={editForm.permissions.can_manage_candidates}
                                            onCheckedChange={(checked) => setEditForm(prev => ({
                                                ...prev,
                                                permissions: { ...prev.permissions, can_manage_candidates: !!checked }
                                            }))}
                                        />
                                        <label htmlFor="manage_candidates" className="text-sm font-medium leading-none">إدارة ومراجعة المرشحين</label>
                                    </div>
                                    <div className="flex items-center space-x-2 space-x-reverse">
                                        <Checkbox
                                            id="manage_appeals"
                                            checked={editForm.permissions.can_manage_appeals}
                                            onCheckedChange={(checked) => setEditForm(prev => ({
                                                ...prev,
                                                permissions: { ...prev.permissions, can_manage_appeals: !!checked }
                                            }))}
                                        />
                                        <label htmlFor="manage_appeals" className="text-sm font-medium leading-none">إدارة الطعون والشكاوى</label>
                                    </div>
                                    <div className="flex items-center space-x-2 space-x-reverse">
                                        <Checkbox
                                            id="manage_settings"
                                            checked={editForm.permissions.can_manage_settings}
                                            onCheckedChange={(checked) => setEditForm(prev => ({
                                                ...prev,
                                                permissions: { ...prev.permissions, can_manage_settings: !!checked }
                                            }))}
                                        />
                                        <label htmlFor="manage_settings" className="text-sm font-medium leading-none">التحكم بمراحل الانتخابات</label>
                                    </div>
                                    <div className="flex items-center space-x-2 space-x-reverse">
                                        <Checkbox
                                            id="manage_users"
                                            checked={editForm.permissions.can_manage_users}
                                            onCheckedChange={(checked) => setEditForm(prev => ({
                                                ...prev,
                                                permissions: { ...prev.permissions, can_manage_users: !!checked }
                                            }))}
                                        />
                                        <label htmlFor="manage_users" className="text-sm font-medium leading-none">إدارة المستخدمين والصلاحيات</label>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>إلغاء</Button>
                        <Button onClick={handleUpdateUser}>حفظ التغييرات</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-destructive">
                            <Trash2 className="h-5 w-5" />
                            تأكيد حذف العضو
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-center text-muted-foreground">
                            هل أنت متأكد من حذف العضو <span className="font-bold text-foreground">{userToDelete?.full_name}</span>؟
                        </p>
                        <p className="text-center text-sm text-destructive mt-2">
                            هذا الإجراء لا يمكن التراجع عنه!
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
                            إلغاء
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteUser} disabled={deleting}>
                            {deleting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    جاري الحذف...
                                </>
                            ) : (
                                "تأكيد الحذف"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
