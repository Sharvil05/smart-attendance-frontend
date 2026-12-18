import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, X, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import { clearAuthSession } from '../utils/auth';
import { useState } from 'react';

export default function Sidebar({ title, navItems, accountItems = [], mobileOpen, onClose }) {
    const location = useLocation();
    const navigate = useNavigate();

    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
            await api.post('/logout');
        } catch (err) {
            console.error('Logout request failed:', err);
        } finally {
            clearAuthSession();
            setShowLogoutConfirm(false);
            navigate('/login', { replace: true });
            setLoggingOut(false);
        }
    };

    const content = (
        <div className="flex flex-col h-full bg-slate-900 text-slate-100">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <div className="font-bold text-base tracking-tight text-white">{title}</div>
                        <div className="text-[11px] text-slate-400 font-medium">Smart Attendance</div>
                    </div>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
                <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Navigation
                </div>

                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname === item.to;

                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            onClick={onClose}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                active
                                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25'
                                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                            }`}
                        >
                            <Icon className="w-5 h-5 shrink-0" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}

                {accountItems.length > 0 && (
                    <div className="pt-4 mt-4 border-t border-slate-800 space-y-1.5">
                        <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Account
                        </div>

                        {accountItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.to}
                                    to={item.to}
                                    onClick={onClose}
                                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
                                >
                                    <Icon className="w-5 h-5 shrink-0" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </nav>

            <div className="p-3 border-t border-slate-800">
                <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(true)}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-500/20 transition-all"
                >
                    <LogOut className="w-5 h-5 shrink-0" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 lg:z-30 shadow-xl">
                {content}
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10">
                        {content}
                    </div>
                </div>
            )}

            {/* LOGOUT CONFIRMATION DIALOG */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                        onClick={() => !loggingOut && setShowLogoutConfirm(false)}
                    />

                    <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100">
                            <AlertTriangle className="h-7 w-7 text-rose-600" />
                        </div>

                        <h2 className="text-center text-xl font-bold text-slate-900">
                            Confirm Logout
                        </h2>

                        <p className="mt-2 text-center text-sm text-slate-500">
                            Are you sure you want to logout from your account?
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                disabled={loggingOut}
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={loggingOut}
                                onClick={handleLogout}
                                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                                {loggingOut ? 'Logging out...' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
