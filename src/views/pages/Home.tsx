import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

export function Home() {
    const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('token')));

    useEffect(() => {
        const syncAuth = () => {
            setIsAuthenticated(Boolean(localStorage.getItem('token')));
        };

        window.addEventListener('authChange', syncAuth);
        window.addEventListener('storage', syncAuth);

        return () => {
            window.removeEventListener('authChange', syncAuth);
            window.removeEventListener('storage', syncAuth);
        };
    }, []);

    return (
        <main className="home-container">
            <section className="hero-section">
                <h2 className="hero-title">
                    Soluciones Gráficas e Insumos al por Mayor
                </h2>
                <p className="hero-subtitle">
                    Abastecemos a imprentas, empresas e instituciones con la mejor calidad en impresiones digitales, offset y distribución de resmas e insumos.
                </p>
            </section>

            <section className="services-grid">
                <Link to="/productos" className="service-card">
                    <h3 className="service-title">Venta de Insumos</h3>
                    <p className="service-description">
                        Papeles, cartulinas, tintas y tóners por bulto o pallet con precios diferenciales y stock permanente.
                    </p>
                </Link>

                <Link to="/pedido-impresion" className="service-card">
                    <h3 className="service-title">Trabajos de Impresión</h3>
                    <p className="service-description">
                        Impresión de folletería, afiches y catálogos en simple y doble faz en gran volumen con acabados de primera.
                    </p>
                </Link>

                <Link to={isAuthenticated ? '/perfil' : '/login'} className="service-card">
                    <h3 className="service-title">Gestión de Pedidos</h3>
                    <p className="service-description">
                        Gestiona tus pedidos de impresion, y pedidos de catalogo, viendo en tiempo real el estado de tu pedido.
                    </p>
                </Link>
            </section>
        </main>
    );
}
