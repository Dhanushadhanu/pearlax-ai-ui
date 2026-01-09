import { useState } from 'react';
import { Plus, Pencil, Eye, Trash2, Search, UserCircle, Mail, Phone } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { RightDrawer } from '@/components/layout/RightDrawer';
import { UserForm } from '@/components/forms/UserForm';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useToast } from '@/hooks/use-toast';
import { mockUsers, mockLines } from '@/data/mockData';
import { User, ProductionLine } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

type DrawerMode = 'create' | 'edit' | 'view' | null;
type RoleFilter = 'all' | 'admin' | 'supervisor' | 'operator';

// Updated role colors with green for operator
const roleColors: Record<string, string> = {
  admin: 'bg-red-100 text-red-800 border-red-300', // Red for admin
  supervisor: 'bg-blue-100 text-blue-800 border-blue-300', // Blue for supervisor
  operator: 'bg-green-100 text-green-800 border-green-300', // Green for operator (changed)
  viewer: 'bg-gray-100 text-gray-800 border-gray-300', // Gray for viewer
};

// Tab colors based on role
const tabColors: Record<RoleFilter, { active: string }> = {
  all: { active: 'data-[state=active]:bg-gray-100 dark:data-[state=active]:bg-gray-800' },
  admin: { active: 'data-[state=active]:bg-red-50 dark:data-[state=active]:bg-red-900/30 data-[state=active]:text-red-700 dark:data-[state=active]:text-red-300' },
  supervisor: { active: 'data-[state=active]:bg-blue-50 dark:data-[state=active]:bg-blue-900/30 data-[state=active]:text-blue-700 dark:data-[state=active]:text-blue-300' },
  operator: { active: 'data-[state=active]:bg-green-50 dark:data-[state=active]:bg-green-900/30 data-[state=active]:text-green-700 dark:data-[state=active]:text-green-300' },
};

// Shift colors
const shiftColors: Record<string, string> = {
  morning: 'text-blue-600', // Blue for morning
  evening: 'text-green-600', // Green for evening
  night: 'text-amber-700', // Brown (amber-700) for night
};

// Status colors - active: green, inactive: red
const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  active: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-300'
  },
  inactive: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-300'
  },
  pending: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-300'
  },
  vacation: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-300'
  }
};

export default function Users() {
  const [users, setUsers] = useLocalStorage<User[]>('qms-users', mockUsers);
  const [lines] = useLocalStorage<ProductionLine[]>('qms-lines', mockLines);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  // const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const { toast } = useToast();

  // Filter users based on search query and role filter
  const filteredUsers = users.filter(user => {
    // Search filter
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.department.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Role filter
    const matchesRole = 
      roleFilter === 'all' || 
      user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const openDrawer = (mode: DrawerMode, user?: User) => {
    setDrawerMode(mode);
    setSelectedUser(user || null);
  };

  const closeDrawer = () => {
    setDrawerMode(null);
    setSelectedUser(null);
  };

  const handleSubmit = (data: any) => {
    if (drawerMode === 'create') {
      const newUser: User = {
        id: `user-${Date.now()}`,
        ...data,
        profilePicture: '',
        lastLogin: null,
        assignedLines: data.assignedLines || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setUsers([...users, newUser]);
      toast({ title: 'User Created', description: `${data.name} has been added.` });
    } else if (drawerMode === 'edit' && selectedUser) {
      setUsers(users.map(u => 
        u.id === selectedUser.id 
          ? { ...u, ...data, updatedAt: new Date().toISOString() }
          : u
      ));
      toast({ title: 'User Updated', description: `${data.name} has been updated.` });
    }
    closeDrawer();
  };

  // const handleDelete = () => {
  //   if (selectedUser) {
  //     setUsers(users.filter(u => u.id !== selectedUser.id));
  //     toast({ title: 'User Deleted', description: `${selectedUser.name} has been removed.`, variant: 'destructive' });
  //     setDeleteDialogOpen(false);
  //     setSelectedUser(null);
  //   }
  // };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Custom StatusBadge component for user status
  const UserStatusBadge = ({ status }: { status: string }) => {
    const statusConfig = statusColors[status.toLowerCase()] || statusColors.inactive;
    return (
      <Badge 
        variant="outline" 
        className={`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} capitalize text-xs`}
      >
        {status}
      </Badge>
    );
  };

  // Count users by role for tab labels
  const roleCounts = {
    all: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    supervisor: users.filter(u => u.role === 'supervisor').length,
    operator: users.filter(u => u.role === 'operator').length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage operators and system users"
        actions={
          <Button onClick={() => openDrawer('create')} className="bg-blue-600 hover:bg-blue-700 gap-2">
            <Plus className="h-4 w-4" />
            Add User
          </Button>
        }
      />

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Role Tabs */}
        <Tabs
          value={roleFilter}
          onValueChange={(v) => setRoleFilter(v as RoleFilter)}
          className="w-full sm:w-auto"
        >
          <TabsList className="bg-gray-100 dark:bg-gray-900">
            <TabsTrigger
              value="all"
              className="dark:text-gray-300 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800"
            >
              All 
            </TabsTrigger>
            <TabsTrigger
              value="admin"
              className={tabColors.admin.active}
            >
              Admin 
            </TabsTrigger>
            <TabsTrigger
              value="supervisor"
              className={tabColors.supervisor.active}
            >
              Supervisor 
            </TabsTrigger>
            <TabsTrigger
              value="operator"
              className={tabColors.operator.active}
            >
              Operator
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Grid View */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="hover:shadow-lg transition-shadow border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3 mb-4">
                <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                  <AvatarFallback className="bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 font-semibold">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                 <h3 className="font-semibold text-gray-900 dark:text-white truncate">{user.name}</h3>
                  <Badge variant="outline" className={`${roleColors[user.role]} capitalize mt-1`}>
                    {user.role}
                  </Badge>
                </div>
                <UserStatusBadge status={user.status} />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="h-4 w-4 text-blue-500" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="h-4 w-4 text-green-500" />
                  <span>{user.phone}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mt-3 pt-3 border-t text-sm">
                <div className="text-gray-700">
                  <span className="text-gray-500">Dept: </span>
                  <span>{user.department}</span>
                </div>
                <span className={`capitalize font-medium ${shiftColors[user.shift] || 'text-gray-600'}`}>
                  {user.shift}
                </span>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-1 pt-3 mt-3 border-t">
                <Button variant="ghost" size="icon" onClick={() => openDrawer('view', user)} className="hover:bg-blue-50">
                  <Eye className="h-4 w-4 text-blue-600" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => openDrawer('edit', user)} className="hover:bg-yellow-50">
                  <Pencil className="h-4 w-4 text-yellow-600" />
                </Button>
                {/* <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => { setSelectedUser(user); setDeleteDialogOpen(true); }}
                  className="hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button> */}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredUsers.length === 0 && (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery || roleFilter !== 'all'
              ? "No users found matching your criteria"
              : "No users found"}
          </p>
          <Button
            onClick={() => openDrawer('create')}
            variant="outline"
            className="mt-4 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Your First User
          </Button>
        </div>
      )}

      {/* Right Drawer */}
      <RightDrawer
        isOpen={drawerMode !== null}
        onClose={closeDrawer}
        title={
          drawerMode === 'create' ? 'Add New User' :
          drawerMode === 'edit' ? 'Edit User' :
          'User Details'
        }
        width="xl"
      >
        {drawerMode === 'view' && selectedUser ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-4 border-white shadow-lg">
                <AvatarFallback className="bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 font-semibold text-2xl">
                  {getInitials(selectedUser.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-bold text-xl text-gray-900">{selectedUser.name}</h3>
                <Badge variant="outline" className={`${roleColors[selectedUser.role]} capitalize mt-2`}>
                  {selectedUser.role}
                </Badge>
              </div>
            </div>

            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500 font-medium">Email</p>
                <p className="text-gray-900">{selectedUser.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Phone</p>
                <p className="text-gray-900">{selectedUser.phone}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 font-medium">Department</p>
                  <p className="text-gray-900">{selectedUser.department}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Shift</p>
                  <p className={`capitalize font-medium ${shiftColors[selectedUser.shift] || 'text-gray-900'}`}>
                    {selectedUser.shift}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Status</p>
                <div className="mt-1">
                  <UserStatusBadge status={selectedUser.status} />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Last Login</p>
                <p className="text-gray-900">
                  {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Never logged in'}
                </p>
              </div>
            </div>
            
            <div className="pt-4 flex justify-center">
              <Button 
                onClick={() => openDrawer('edit', selectedUser)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600 px-8 py-6 text-md"
                size="lg"
              >
                Edit User
              </Button>
            </div>
          </div>
        ) : (
          <UserForm
            user={selectedUser || undefined}
            lines={lines}
            onSubmit={handleSubmit}
            onCancel={closeDrawer}
          />
        )}
      </RightDrawer>

      {/* Delete Confirmation */}
      {/* <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-700">Delete User?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-semibold text-gray-900">"{selectedUser?.name}"</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-300 hover:bg-gray-50">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-600"
            >
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog> */}
    </div>
  );
}