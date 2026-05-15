import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export interface PromoData {
  sku: string;
  precio: number;
  costo: number;
  ventas: number;
  cantidad: number;
  categoria: string;
  region: string;
  fecha: string;
  descuento: number; // 0 or 1
  margen: number;
  mes: string;
}

const normalizeKey = (key: string) => key.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

const parseDescuento = (val: any): number => {
  if (val === undefined || val === null || val === '') return 0;
  if (typeof val === 'number') return val > 0 ? 1 : 0;
  const s = String(val).toLowerCase().trim();
  if (['1', 'si', 'sí', 'yes', 'true', 'descuento', 'promo', 'promocion'].includes(s)) return 1;
  const parsed = parseFloat(s);
  if (!isNaN(parsed) && parsed > 0) return 1;
  return 0;
};

// Funciones para encontrar columnas con nombres variables
const findColumn = (row: any, keywords: string[]): any => {
  const keys = Object.keys(row);
  for (const k of keys) {
    if (keywords.some(kw => k.includes(kw))) {
      return row[k];
    }
  }
  return null;
};

export const parseFile = async (file: File): Promise<PromoData[]> => {
  return new Promise((resolve, reject) => {
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheet = workbook.SheetNames[0];
          const rawData = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);
          resolve(processData(rawData));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsBinaryString(file);
    } else {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(processData(results.data));
        },
        error: reject
      });
    }
  });
};

const processData = (rawData: any[]): PromoData[] => {
  return rawData.map(row => {
    // Normalizar todas las llaves para que la búsqueda sea más fácil
    const normalizedRow: any = {};
    Object.keys(row).forEach(k => {
      normalizedRow[normalizeKey(k)] = row[k];
    });

    // Extraer datos usando heurísticas de nombres
    const precio = parseFloat(findColumn(normalizedRow, ['precio', 'price'])) || 0;
    const costo = parseFloat(findColumn(normalizedRow, ['costo', 'cost'])) || 0;
    const ventas = parseFloat(findColumn(normalizedRow, ['venta', 'ingreso', 'revenue', 'sales'])) || 0;
    const cantidad = parseFloat(findColumn(normalizedRow, ['cantidad', 'unidades', 'qty', 'quantity'])) || 0;
    
    const descRaw = findColumn(normalizedRow, ['descuento', 'promo', 'discount']);
    const descuento = parseDescuento(descRaw);
    
    const rawFecha = findColumn(normalizedRow, ['fecha', 'date']);
    const fecha = rawFecha ? new Date(rawFecha) : new Date();
    // Validar si la fecha es correcta
    const validFecha = isNaN(fecha.getTime()) ? new Date() : fecha;
    const mes = `${validFecha.getFullYear()}-${String(validFecha.getMonth() + 1).padStart(2, '0')}`;

    return {
      sku: String(findColumn(normalizedRow, ['sku', 'id', 'producto']) || 'N/A'),
      precio,
      costo,
      ventas,
      cantidad,
      categoria: String(findColumn(normalizedRow, ['categoria', 'category', 'tipo']) || 'General'),
      region: String(findColumn(normalizedRow, ['region', 'zona', 'territorio']) || 'General'),
      fecha: validFecha.toISOString(),
      descuento,
      margen: precio - costo,
      mes
    };
  });
};
