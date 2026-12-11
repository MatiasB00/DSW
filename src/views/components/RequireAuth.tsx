import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../lib/apiFetch';

type UserRole = 'admin' | 'cliente';
type AccessState = 'checking' | 'authorized' | 'forbidden' | 'anonymous' | 'error';

interface RequireAuthProps {
    children: React.ReactNode;
    requiredRole?: UserRole;
}

export function RequireAuth({ children, requiredRole }: RequireAuthProps) {
    const [access, setAccess] = useState<AccessState>('checking');

    useEffect(() => {
        let cancelled = false;
        setAccess('checking');

        const checkAccess = async () => {
            if (!localStorage.getItem('token')) {
                setAccess('anonymous');
                return;
            }

            try {
                const response = await apiFetch('/api/auth/me');
                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.dispatchEvent(new Event('authChange'));
                    if (!cancelled) setAccess('anonymous');
                    return;
                }
                if (!response.ok) {
                    throw new Error('No se pudo verificar la sesión.');
                }

                const user = await response.json();
                localStorage.setItem('user', JSON.stringify(user));

                if (!cancelled) {
                    if (requiredRole && user.rol !== requiredRole) {
                        setAccess('forbidden');
                    } else {
                        setAccess('authorized');
                    }
                }
            } catch {
                if (!cancelled) setAccess('error');
            }
        };

        void checkAccess();
        return () => {
            cancelled = true;
        };
    }, [requiredRole]);

    if (access === 'checking') {
        return <p role="status">{requiredRole ? 'Verificando acceso...' : 'Verificando sesión...'}</p>;
    }
    if (access === 'anonymous') return <Navigate to="/login" replace />;
    if (access === 'forbidden') return <Navigate to="/" replace />;
    if (access === 'error') {
        return (
            <p role="alert">
                {requiredRole
                    ? 'No se pudo verificar el acceso al panel. Intentá nuevamente.'
                    : 'No se pudo verificar la sesión. Intentá nuevamente.'}
            </p>
        );
    }
    return <>{children}</>;
}