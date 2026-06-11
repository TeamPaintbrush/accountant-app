import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Pencil, Trash2, Users, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { AppUser, UserRole } from '../types';
import Modal from '../components/UI/Modal';
import { useToast } from '../hooks/useToast';

const ROLE_COLORS: Record<UserRole, string> = {
  Admin: 'bg-purple-50 text-purple-700 border-purple-200',
  Preparer: 'bg-blue-50 text-blue-700 border-blue-200',
  Reviewer: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Client: 'bg-gray-50 text-gray-600 border-gray-200',
};

const STATUS_COLORS = {
  Active: 'bg-emerald-50 text-emerald-700',
  Inactive: 'bg-gray-50 text-gray-500',
  Pending: 'bg-amber-50 text-amber-700',
};

const roles: UserRole[] = ['Admin', 'Preparer', 'Reviewer', 'Client'];

const defaultForm = { name: '', email: '', role: 'Preparer' as UserRole, status: 'Active' as AppUser['status'] };

const UserManagement: React.FC = () => {
  const { appUsers, addAppUser, updateAppUser, deleteAppUser, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const bizUsers = appUsers.filter((u) => u.businessIds.includes(activeBusinessId));
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);

  const openAdd = () => { setEditing(null); setForm(defaultForm); setShowModal(true); };
  const openEdit = (u: AppUser) => { setEditing(u); setForm({ name: u.name, email: u.email, role: u.role, status: u.status }); setShowModal(true); };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Missing Fields', 'Name and email are required.');
      return;
    }
    if (editing) {
      updateAppUser(editing.id, { name: form.name, email: form.email, role: form.role, status: form.status });
      toast.success('User Updated', `${form.name} has been updated.`);
    } else {
      const user: AppUser = {
        id: `usr-${Date.now()}`, name: form.name, email: form.email, role: form.role,
        status: form.status, createdAt: new Date().toISOString(), businessIds: [activeBusinessId],
      };
      addAppUser(user);
      toast.success('User Added', `${form.name} has been added as ${form.role}.`);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    deleteAppUser(id);
    setDeleteConfirm(null);
    toast.success('User Removed', 'The user has been removed.');
  };

  const roleCounts = roles.reduce((acc, r) => ({ ...acc, [r]: bizUsers.filter((u) => u.role === r).length }), {} as Record<UserRole, number>);

  const inputCls = 'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">User Management</h2>
          <p className="text-sm text-gray-500 mt-0.5">{bizUsers.length} team members</p>
        </div>
        <button type="button" onClick={openAdd} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Role summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {roles.map((role) => (
          <div key={role} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-gray-500">{role}s</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{roleCounts[role] ?? 0}</p>
            <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border mt-1 ${ROLE_COLORS[role]}`}>{role}</span>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {bizUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['Name', 'Email', 'Role', 'Status', 'Last Login', 'Created', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bizUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-white">{user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}</span>
                        </div>
                        <span className="font-medium text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">{user.email}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${ROLE_COLORS[user.role]}`}>{user.role}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[user.status]}`}>{user.status}</span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">
                      {user.lastLogin ? format(new Date(user.lastLogin), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{format(new Date(user.createdAt), 'MMM d, yyyy')}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => openEdit(user)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setDeleteConfirm(user.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No users yet. Add team members above.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit User' : 'Add User'} size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Name <span className="text-red-500">*</span></label>
            <input type="text" placeholder="e.g. Alex Chen" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Email Address <span className="text-red-500">*</span></label>
            <input type="email" placeholder="e.g. alex@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Role</label>
              <div className="relative">
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className={`${inputCls} appearance-none pr-9 bg-white`} aria-label="Role">
                  {roles.map((r) => <option key={r}>{r}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Status</label>
              <div className="relative">
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AppUser['status'] })} className={`${inputCls} appearance-none pr-9 bg-white`} aria-label="Status">
                  <option>Active</option><option>Inactive</option><option>Pending</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
            <strong>Role permissions:</strong> Admin — full access. Preparer — create/edit entries. Reviewer — approve only. Client — read-only view.
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={handleSubmit} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700">{editing ? 'Save Changes' : 'Add User'}</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Remove User" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Are you sure you want to remove this user? They will lose access immediately.</p>
          <div className="flex gap-3">
            <button type="button" onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={() => handleDelete(deleteConfirm!)} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700">Remove User</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;
