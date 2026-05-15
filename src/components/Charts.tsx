import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import type { PromoData } from '../lib/parser';

interface ChartProps {
  data: PromoData[];
}

// 1. Promedio de ingresos por producto con vs. sin descuento
export const IngresosPromedio: React.FC<ChartProps> = ({ data }) => {
  const chartData = useMemo(() => {
    let revPromo = 0, countPromo = 0, revNoPromo = 0, countNoPromo = 0;
    data.forEach(d => {
      const rev = d.precio * d.cantidad;
      if (d.descuento === 1) { revPromo += rev; countPromo++; }
      else { revNoPromo += rev; countNoPromo++; }
    });
    return [
      { name: 'Sin Descuento', Ingresos: countNoPromo ? revNoPromo / countNoPromo : 0 },
      { name: 'Con Descuento', Ingresos: countPromo ? revPromo / countPromo : 0 }
    ];
  }, [data]);

  return (
    <div className="glass-panel chart-card">
      <h3>Promedio de Ingresos</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="name" stroke="var(--text-secondary)" />
            <YAxis stroke="var(--text-secondary)" />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
            <Bar dataKey="Ingresos" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 2. Margen promedio (precio - costo)
export const MargenPromedio: React.FC<ChartProps> = ({ data }) => {
  const chartData = useMemo(() => {
    let mPromo = 0, cPromo = 0, mNoPromo = 0, cNoPromo = 0;
    data.forEach(d => {
      if (d.descuento === 1) { mPromo += d.margen; cPromo++; }
      else { mNoPromo += d.margen; cNoPromo++; }
    });
    return [
      { name: 'Sin Descuento', Margen: cNoPromo ? mNoPromo / cNoPromo : 0 },
      { name: 'Con Descuento', Margen: cPromo ? mPromo / cPromo : 0 }
    ];
  }, [data]);

  return (
    <div className="glass-panel chart-card">
      <h3>Margen Promedio (Tratados vs. No Tratados)</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="name" stroke="var(--text-secondary)" />
            <YAxis stroke="var(--text-secondary)" />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
            <Bar dataKey="Margen" fill="var(--accent-secondary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 3. Cantidad total de unidades vendidas con descuento vs sin descuento (por mes)
export const UnidadesPorMes: React.FC<ChartProps> = ({ data }) => {
  const chartData = useMemo(() => {
    const map: any = {};
    data.forEach(d => {
      if (!map[d.mes]) map[d.mes] = { mes: d.mes, SinDescuento: 0, ConDescuento: 0 };
      if (d.descuento === 1) map[d.mes].ConDescuento += d.cantidad;
      else map[d.mes].SinDescuento += d.cantidad;
    });
    return Object.values(map).sort((a: any, b: any) => a.mes.localeCompare(b.mes));
  }, [data]);

  return (
    <div className="glass-panel chart-card">
      <h3>Unidades Vendidas por Mes</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="mes" stroke="var(--text-secondary)" />
            <YAxis stroke="var(--text-secondary)" />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
            <Legend />
            <Bar dataKey="SinDescuento" fill="#94a3b8" />
            <Bar dataKey="ConDescuento" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 4. Evolución mensual de ventas promedio en ambos grupos
export const EvolucionMensualVentas: React.FC<ChartProps> = ({ data }) => {
  const chartData = useMemo(() => {
    const map: any = {};
    data.forEach(d => {
      if (!map[d.mes]) map[d.mes] = { mes: d.mes, vP: 0, cP: 0, vN: 0, cN: 0 };
      const rev = d.precio * d.cantidad;
      if (d.descuento === 1) { map[d.mes].vP += rev; map[d.mes].cP++; }
      else { map[d.mes].vN += rev; map[d.mes].cN++; }
    });
    return Object.values(map).map((m: any) => ({
      mes: m.mes,
      SinDescuento: m.cN ? m.vN / m.cN : 0,
      ConDescuento: m.cP ? m.vP / m.cP : 0
    })).sort((a: any, b: any) => a.mes.localeCompare(b.mes));
  }, [data]);

  return (
    <div className="glass-panel chart-card">
      <h3>Evolución Mensual Ventas Promedio</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="mes" stroke="var(--text-secondary)" />
            <YAxis stroke="var(--text-secondary)" />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
            <Legend />
            <Line type="monotone" dataKey="SinDescuento" stroke="#94a3b8" strokeWidth={3} />
            <Line type="monotone" dataKey="ConDescuento" stroke="#8b5cf6" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
