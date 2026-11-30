const portadas = {
  '1984': '1984.jpg',
  'anna karenina': 'anna.jpg',
  'cien anos de soledad': 'cien.jpg',
  'el conde de montecristo': 'conde.jpg',
  'crimen y castigo': 'crimen.jpg',
  'cumbres borrascosas': 'cumbres.jpg',
  'don quijote de la mancha': 'don_q.jpg',
  'el retrato de dorian gray': 'dorian.jpg',
  'dracula': 'dracula.jpg',
  'frankenstein': 'frank.jpg',
  'el gran gatsby': 'gran.jpg',
  'jane eyre': 'jane.jpg',
  'la metamorfosis': 'metamorfosis.jpg',
  'la odisea': 'odisea.jpg',
  'el principito': 'principito.jpg',
}

export function portadaLocal(nombre = '') {
  const titulo = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  const archivo = portadas[titulo]
  return archivo ? `/libros/${archivo}` : ''
}
