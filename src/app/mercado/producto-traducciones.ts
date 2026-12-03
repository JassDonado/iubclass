const nombresEspanol: Readonly<Record<string, string>> = {
  apple: 'Manzana',
  'beef steak': 'Bistec de res',
  'cat food': 'Comida para gato',
  'chicken meat': 'Pollo',
  'cooking oil': 'Aceite de cocina',
  cucumber: 'Pepino',
  'dog food': 'Comida para perro',
  eggs: 'Huevos',
  'fish steak': 'Filete de pescado',
  'green bell pepper': 'Pimiento verde',
  'green chili pepper': 'Chile verde',
  'honey jar': 'Miel',
  'ice cream': 'Helado',
  juice: 'Jugo',
  kiwi: 'Kiwi',
  lemon: 'Limón',
  milk: 'Leche',
  mulberry: 'Mora',
  'nescafe coffee': 'Café Nescafé',
  potatoes: 'Papas',
  'protein powder': 'Proteína en polvo',
  'red onions': 'Cebollas rojas',
  rice: 'Arroz',
  'soft drinks': 'Gaseosas',
  strawberry: 'Fresa',
  'tissue paper box': 'Caja de pañuelos',
  water: 'Agua',
};

const terminosApi: Readonly<Record<string, string>> = {
  'aceite de cocina': 'cooking oil',
  agua: 'water',
  arroz: 'rice',
  bistec: 'beef steak',
  'bistec de res': 'beef steak',
  cafe: 'nescafe coffee',
  chile: 'pepper',
  'chile verde': 'green chili pepper',
  comida: 'food',
  fresa: 'strawberry',
  helado: 'ice cream',
  huevos: 'eggs',
  jugo: 'juice',
  kiwi: 'kiwi',
  leche: 'milk',
  limon: 'lemon',
  manzana: 'apple',
  miel: 'honey',
  mora: 'mulberry',
  papa: 'potatoes',
  papas: 'potatoes',
  pepino: 'cucumber',
  pescado: 'fish steak',
  pollo: 'chicken meat',
  'proteina en polvo': 'protein powder',
  pimiento: 'pepper',
  'pimiento verde': 'green bell pepper',
  'refrescos': 'soft drinks',
  'cebolla roja': 'red onions',
  'cebollas rojas': 'red onions',
};

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('es-CO');
}

export function nombreProductoEnEspanol(nombre: string): string {
  return nombresEspanol[normalizar(nombre)] ?? nombre;
}

export function terminoBusquedaEnApi(termino: string): string {
  return terminosApi[normalizar(termino)] ?? termino;
}

export function nombreCategoriaEnEspanol(categoria: string): string {
  if (normalizar(categoria) === 'groceries') {
    return 'Abarrotes';
  }
  return categoria;
}
