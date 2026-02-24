import React from 'react';
import { useRouter } from 'next/router';

const Sidebar = ({ user, onLogout }) => {
  const router = useRouter();

  const navItems = [
    { name: 'Tasks', path: '/', icon: '📋' },
  ];

  return (
    <div className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">Task Manager</h1>
        <p className="text-sm text-gray-400 mt-1">Dashboard</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <button
                onClick={() => router.push(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  router.pathname === item.path
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-800">
        <div className="mb-3 px-2">
          <p className="text-sm text-gray-400">Logged in as</p>
          <p className="text-sm font-medium truncate">{user?.name || user?.email}</p>
        </div>
        <button
          onClick={onLogout}
          className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors font-medium text-sm"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
