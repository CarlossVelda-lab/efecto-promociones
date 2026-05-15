import React, { useState } from 'react';
import { Dropzone } from './components/Dropzone';
import { type PromoData, parseFile } from './lib/parser';
import {
  IngresosPromedio,
  MargenPromedio,
  UnidadesPorMes,
  EvolucionMensualVentas
} from './components/Charts';
import { LLMPanel } from './components/LLMPanel';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import './App.css';

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: Error | null}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger)' }}>
          <h2>Algo salió mal al renderizar la aplicación.</h2>
          <p>{this.state.error?.message}</p>
          <button className="btn-primary" onClick={() => window.location.reload()}>Recargar página</button>
        </div>
      );
    }
    return this.props.children; 
  }
}

function AppContent() {
  const [data, setData] = useState<PromoData[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleFileLoaded = async (file: File) => {
    setLoading(true);
    setError('');
    try {
      const parsedData = await parseFile(file);
      if (parsedData.length === 0) {
        throw new Error('El archivo está vacío o no tiene el formato correcto.');
      }
      setData(parsedData);
    } catch (err: any) {
      setError('Error procesando archivo: ' + (err.message || 'Formato inválido'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Efecto de Promociones</h1>
        <p>Analiza el impacto de tus descuentos en ventas y comportamiento del cliente</p>
      </header>

      <div className="layout-grid">
        <aside className="glass-panel instructions-panel">
          <h3><AlertCircle size={20} /> Instrucciones de Uso</h3>
          <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Sube un archivo Excel (.xlsx) o CSV. El sistema detectará las siguientes columnas automáticamente:
          </p>
          <ul>
            <li><CheckCircle2 size={16} color="var(--success)" /> Precio / Precios</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Costo / Costos</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> SKU / ID de producto</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Ventas / Ingresos</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Cantidad Vendida / Cantidad</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Categoría del producto</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Región</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Fecha (ej. YYYY-MM-DD)</li>
            <li><CheckCircle2 size={16} color="var(--success)" /> Descuento / Promoción</li>
          </ul>
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            * La columna de descuento se convertirá automáticamente a 1 (si hay promoción) o 0 (sin promoción).
          </p>
        </aside>

        <main>
          {data.length === 0 ? (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Dropzone onFileLoaded={handleFileLoaded} />
              {loading && <p style={{ textAlign: 'center', marginTop: '1rem' }}>Procesando y analizando datos...</p>}
              {error && <p style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--danger)' }}>{error}</p>}
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: 'var(--text-primary)' }}>Dashboard de Resultados ({data.length} registros)</h2>
                <button className="btn-primary" onClick={() => setData([])}>Cargar otro archivo</button>
              </div>

              <div className="charts-grid">
                <IngresosPromedio data={data} />
                <MargenPromedio data={data} />
                <UnidadesPorMes data={data} />
                <EvolucionMensualVentas data={data} />
              </div>

              <LLMPanel data={data} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

export default App;
