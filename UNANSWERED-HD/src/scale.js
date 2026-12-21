import * as T from 'three'

// World X,Y,Z in cm. The pivot for placement is the centre of the bottom
// face. Hinges and wheels keep their own local axes underneath that reference.
function spec(label, size, footprint = null) {
  return { label, size, footprint, pivot: 'floor-centre' }
}
export const MODEL_SPECS = {
  desk: spec('Бюро', [601,75,122], [605,122]),
  chair: spec('Стол', [72,101,70], [72,72]),
  bed: spec('Легло', [70,60,190], [71,190]),
  door: spec('Изход', [92,200,25]),
  recordsDoor: spec('Архив', [18,200,143]),
  serviceDoor: spec('Сервизно', [18,200,143]),
  locker: spec('Склад', [119,184,87], [122,75]),
  records: spec('Протоколи', [156,210,61], [160,65]),
  maintenance: spec('Сервиз', [156,210,61], [160,65]),
  parts: spec('Блокове', [170,180,65], [174,72]),
  keyboard: spec('Клавиатура', [42,4,17]),
  cart: spec('Количка', [56,80,74], [60,76]),
  tv: spec('Телевизор', [40,42,48]),
  printer: spec('Принтер', [53,35,43]),
  // 39 cm receiver plus the adjacent microphone.
  radio: spec('Радио', [51,20,24]),
  terminal: spec('Терминал', [55,42,43]),
  phone1: spec('Телефон I', [25,14,22]),
  phone2: spec('Телефон II', [25,14,22]),
  phone3: spec('Телефон III', [25,14,22]),
  mug: spec('Чаша', [13,10,9]),
  paper: spec('Дневник', [30,2,35]),
  drawer: spec('Чекмедже', [118,18,84]),
  camera: spec('Камера', [65,58,35]),
  clock: spec('Часовник', [20,62,54]),
  map: spec('Карта', [33,114,193]),
  patch: spec('Свързване', [52,103,156]),
  scope: spec('Резерв', [35,104,156]),
}

// Ignore projected shadows and light halos, never the moving solid parts.
export function measure(model) {
  model.updateWorldMatrix(true, true)
  const bounds = new T.Box3()
  model.traverse(m => {
    if (m.isMesh && !m.userData.effect && !m.userData.omitSize)
      bounds.expandByObject(m, true)
  })
  const pivot = bounds.getCenter(new T.Vector3())
  pivot.y = bounds.min.y
  return { bounds, pivot, size: bounds.getSize(new T.Vector3()).multiplyScalar(100).toArray() }
}
