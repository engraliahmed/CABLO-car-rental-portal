import React, { useState, useMemo } from 'react';
import UserEditModal from './UserEditModal';

const UsersTab = React.memo(({ users, onEditUser, onDeleteUser, onExportCSV, editingUser, onUserEditSubmit, onCancelUserEdit, currentUserId }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      u._id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const handleExport = () => {
    const dataRows = filteredUsers.map(u => ({
      UserID: u._id,
      Name: u.name,
      Email: u.email,
      Phone: u.phone || 'N/A',
      License: u.licenseNumber || 'N/A',
      Role: u.role
    }));
    onExportCSV(dataRows, `clients-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <input 
          type="text" 
          placeholder="Search users by name, email, phone..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-80 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" 
        />
        <button 
          onClick={handleExport}
          className="w-full sm:w-auto px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Export Clients CSV
        </button>
      </div>

      <div className="bg-white border border-slate-100 shadow-xs rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-semibold">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] tracking-wider uppercase font-black">
                <th className="p-4">Client Profile</th>
                <th className="p-4">Contact Phone</th>
                <th className="p-4">Driving License</th>
                <th className="p-4">System Privilege</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredUsers.map(u => (
                <tr key={u._id} className="hover:bg-slate-50/20">
                  <td className="p-4">
                    <div className="font-extrabold text-slate-900">{u.name}</div>
                    <span className="text-[10px] text-slate-400 font-semibold">{u.email}</span>
                  </td>
                  <td className="p-4 font-mono text-slate-600">{u.phone || '—'}</td>
                  <td className="p-4 font-extrabold text-slate-800 uppercase">{u.licenseNumber || '—'}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                      u.role === 'admin' 
                        ? 'bg-slate-900 text-white' 
                        : 'bg-slate-100 text-slate-650 border border-slate-200'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => onEditUser(u)} className="p-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer bg-white">
                        <span className="material-symbols-outlined text-sm font-bold">edit</span>
                      </button>
                      <button 
                        onClick={() => onDeleteUser(u._id)} 
                        disabled={u._id === currentUserId}
                        className="p-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl text-red-655 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        title={u._id === currentUserId ? 'Logged-in Admin Account' : 'Delete Account'}
                      >
                        <span className="material-symbols-outlined text-sm font-bold">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-slate-400 font-bold">No registered users match the filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingUser && (
        <UserEditModal 
          user={editingUser} 
          onSubmit={onUserEditSubmit} 
          onCancel={onCancelUserEdit} 
        />
      )}

    </div>
  );
});

export default UsersTab;
