export interface LocationInfo {
  name: string;
  icon: string;
  intro: string;
  steps: string[];
}

export const STEPS_PER_LOCATION = 6;

export const LOCATIONS: LocationInfo[] = [
  {
    name: 'Старый двор',
    icon: '🏡',
    intro: 'Заросший двор за домом. Давайте вернём ему жизнь.',
    steps: [
      'Расчистили сорняки',
      'Посеяли зелёную траву',
      'Посадили яблоню',
      'Поставили забор',
      'Разбили клумбу',
      'Поставили скамейку и фонарик',
    ],
  },
  {
    name: 'Тихий пруд',
    icon: '🪷',
    intro: 'Пересохший пруд ждёт воды и кувшинок.',
    steps: [
      'Расчистили берег',
      'Наполнили пруд водой',
      'Высадили кувшинки',
      'Построили мостик',
      'Посадили иву',
      'Поселили уточек',
    ],
  },
  {
    name: 'Стеклянная оранжерея',
    icon: '🪴',
    intro: 'Старая оранжерея с разбитыми стёклами.',
    steps: [
      'Починили каркас',
      'Вставили стёкла',
      'Поставили горшки с ростками',
      'Зацвели цветы',
      'Повесили тёплые лампы',
      'Прилетели бабочки',
    ],
  },
  {
    name: 'Терраса на закате',
    icon: '🌅',
    intro: 'Каменная терраса с видом на закат.',
    steps: [
      'Выложили плитку',
      'Поставили перила',
      'Зазеленели вьюнки',
      'Зажглись фонарики',
      'Накрыли столик для чая',
      'Показались первые звёзды',
    ],
  },
];

export const TOTAL_STEPS = LOCATIONS.length * STEPS_PER_LOCATION;

export function stepFor(done: number, loc: number): number {
  return Math.max(0, Math.min(STEPS_PER_LOCATION, done - loc * STEPS_PER_LOCATION));
}
