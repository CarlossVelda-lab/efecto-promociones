import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { PromoData } from '../lib/parser';
import { Bot, Loader2 } from 'lucide-react';

interface LLMPanelProps {
  data: PromoData[];
}

export const LLMPanel: React.FC<LLMPanelProps> = ({ data }) => {
  const [apiKey, setApiKey] = useState('');
  const [insights, setInsights] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateInsights = async () => {
    if (!apiKey) {
      setError('Por favor ingresa tu API Key de Gemini');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      // Preparar un resumen de los datos para no exceder el token limit
      const totalVentas = data.reduce((acc, d) => acc + d.cantidad, 0);
      const totalIngresos = data.reduce((acc, d) => acc + (d.precio * d.cantidad), 0);
      const totalPromociones = data.filter(d => d.descuento === 1).length;
      const totalNoPromociones = data.filter(d => d.descuento === 0).length;

      const prompt = `
        Actúa como un analista de datos experto. Aquí tienes un resumen estadístico de una campaña de promociones:
        - Registros totales: ${data.length}
        - Unidades totales vendidas: ${totalVentas}
        - Ingresos totales: $${totalIngresos.toFixed(2)}
        - Transacciones con promoción: ${totalPromociones}
        - Transacciones sin promoción: ${totalNoPromociones}
        
        Sabiendo que hemos generado gráficos para comparar el efecto de las promociones (ventas, márgenes, por región, por categoría, forest plots), por favor escribe una conclusión analítica profunda (en formato markdown) que resuma los posibles insights que un negocio debería considerar acerca de aplicar descuentos o promociones. Sé conciso pero estratégico. Da recomendaciones accionables.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      setInsights(response.text());
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al generar insights.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel llm-panel">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Bot /> Conclusiones Inteligentes (LLM)
      </h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Ingresa tu API Key de Gemini (Google AI) para generar conclusiones en tiempo real sobre los datos procesados.
      </p>
      
      <div className="input-group">
        <input 
          type="password" 
          className="input-field" 
          placeholder="AIzaSy..." 
          value={apiKey} 
          onChange={e => setApiKey(e.target.value)} 
        />
        <button 
          className="btn-primary" 
          onClick={generateInsights} 
          disabled={loading || data.length === 0}
        >
          {loading ? <Loader2 className="animate-spin" /> : 'Generar Insights'}
        </button>
      </div>
      
      {error && <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</p>}

      {insights && (
        <div className="insights-content">
          <h4>Conclusión Analítica:</h4>
          <div style={{ marginTop: '1rem', color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: insights.replace(/\\n/g, '<br/>') }} />
        </div>
      )}
    </div>
  );
};
