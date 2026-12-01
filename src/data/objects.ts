import type { GameState } from '../engine/state';

export interface InspectField {
  label: string;
  value: string;
}

export interface SceneObject {
  id: string;
  name: string;
  short: string;
  asset: string;
  /** position in the 1600×900 scene, centre of the sprite */
  x: number;
  y: number;
  /** CSS size in virtual pixels */
  size: number;
  rotate?: number;
  z?: number;
  /** CSS filter / blend tweaks per object */
  filter?: string;
  /** decorative objects are visible but not interactive */
  decorative?: boolean;
  /** unlocked dossier page ids on first inspection */
  unlock?: string[];
  /** flags set on first inspection */
  flags?: string[];
  hook?: string;
  hint?: string;
  inspect: (s: GameState) => {
    subtitle: string;
    body: string;
    fields: InspectField[];
    analysis: string;
  };
}

export const ASSET = (name: string): string => new URL('../../assets/textures/' + name, import.meta.url).href;

export const SCENE_OBJECTS: SceneObject[] = [
  {
    id: 'dossier',
    name: 'Личное досье LQ-4119',
    short: 'Досье',
    asset: 'folder-icon.png',
    x: 600,
    y: 575,
    size: 238,
    rotate: -3,
    z: 30,
    hint: 'Открыть досье',
    unlock: [],
    inspect: () => ({
      subtitle: 'ОСНОВНОЙ ДОКУМЕНТ',
      body: 'Папка внутреннего надзора Qillu. Фиолетовый картон, золотой кант, пломба СБ. На корешке — «LQ-4119». Внутри — то, что о ней знает корпорация. И то, что она позволила мне узнать.',
      fields: [
        { label: 'Номер', value: 'LQ-4119' },
        { label: 'Статус', value: 'Активно · ДСП' },
        { label: 'Страниц', value: '8' },
      ],
      analysis: 'Досье дополняется по мере разговора. Некоторые страницы закрыты до получения оснований.',
    }),
  },
  {
    id: 'photo',
    name: 'Фотография, 3019',
    short: 'Фото',
    asset: 'photo.png',
    x: 1180,
    y: 605,
    size: 88,
    rotate: 5,
    z: 24,
    unlock: ['family'],
    flags: ['photo_seen'],
    hook: 'obj_photo',
    inspect: () => ({
      subtitle: 'ЛИЧНОЕ ИМУЩЕСТВО · ФОТОБУМАГА',
      body: 'Глянцевая карточка, края обтрепаны. Андре на выпуске юридического факультета · [УЧЕБНОЕ ЗАВЕДЕНИЕ НЕ УКАЗАНО]. Волосы уже ниже лопаток, форма не по размеру, улыбка — чужая. На обороте фиолетовыми чернилами: «Не оборачивайся. А.»',
      fields: [
        { label: 'Материал', value: 'Фотобумага, 10×15' },
        { label: 'Дата', value: '[ДАТА ИЗЪЯТА]' },
        { label: 'Провенанс', value: 'Личные вещи субъекта' },
      ],
      analysis: 'Она не носит её с собой просто так. И не показывает первой.',
    }),
  },
  {
    id: 'pills',
    name: 'Транексам, 500 мг',
    short: 'Флакон',
    asset: 'pill-canister.png',
    x: 1280,
    y: 612,
    size: 96,
    rotate: 9,
    z: 32,
    unlock: ['medical'],
    flags: ['pills_seen'],
    hook: 'obj_pills',
    inspect: () => ({
      subtitle: 'МЕДИКАМЕНТ · ЛИЧНОЕ',
      body: 'Флакон почти пуст: две таблетки на дне. Этикетка: «Люсайн А., 1 таб. 3 р/д, при кровотечении — 2 таб., немедленно в медотсек». Дата выдачи: 19.11.3026. Врач: дежурный медотсека Qillu.',
      fields: [
        { label: 'Препарат', value: 'Транексамовая кислота' },
        { label: 'Назначение', value: 'Гемофилия A' },
        { label: 'Врач', value: 'Дежурный врач' },
        { label: 'Остаток', value: '2 таблетки' },
      ],
      analysis: 'Флакон выписан в медотсеке Qillu. Слишком аккуратная деталь для простого совпадения.',
    }),
  },
  {
    id: 'pen',
    name: 'Ручка Q-Central',
    short: 'Ручка',
    asset: 'pen-qillu.png',
    x: 820,
    y: 598,
    size: 124,
    rotate: -16,
    z: 26,
    unlock: ['career'],
    flags: ['pen_seen'],
    hook: 'obj_pen',
    inspect: () => ({
      subtitle: 'КАНЦЕЛЯРИЯ · Q-CENTRAL',
      body: 'Тяжёлая ручка Qillu, центральное командование. Золотое перо, фиолетовая эмаль. На корпусе — микроскопическая гравировка: «LQ-3018». Внутри — синие чернила NanoTrasen. Кто-то очень долго не менял стержень.',
      fields: [
        { label: 'Модель', value: 'Q-Central, серия 4' },
        { label: 'Гравировка', value: 'LQ-3018' },
        { label: 'Чернила', value: 'NanoTrasen blue' },
      ],
      analysis: 'Ручка с её первого дела. Она до сих пор подписывает бумаги Qillu чернилами NanoTrasen.',
    }),
  },
  {
    id: 'id',
    name: 'ID Qillu, допуск B-2',
    short: 'ID',
    asset: 'id-qillu.png',
    x: 1030,
    y: 610,
    size: 118,
    rotate: 8,
    z: 28,
    unlock: [],
    flags: ['id_seen'],
    hook: 'obj_id',
    inspect: () => ({
      subtitle: 'СЛУЖЕБНЫЙ ИДЕНТИФИКАТОР',
      body: 'Серебро, фиолетовый кант, голограмма с логотипом. «ЛЮСАЙН А. / ЮРИДИЧЕСКИЙ ДЕПАРТАМЕНТ / ДОПУСК B-2 / КОНТРАКТ: ТСФ, 3021–3027». На обороте — мелкий текст: «Гражданство предоставлено в целях исполнения контракта и может быть отозвано...»',
      fields: [
        { label: 'Допуск', value: 'B-2' },
        { label: 'Статус', value: 'Приостановлен' },
        { label: 'Действителен до', value: '3027' },
      ],
      analysis: 'Она называет это ошейником. Неудивительно.',
    }),
  },
  {
    id: 'coin',
    name: 'Монета СССП, 2988',
    short: 'Монета',
    asset: 'coin.png',
    x: 1360,
    y: 632,
    size: 78,
    rotate: 0,
    z: 22,
    unlock: [],
    flags: ['coin_seen'],
    hook: 'obj_coin',
    inspect: () => ({
      subtitle: 'ЛИЧНЫЙ ПРЕДМЕТ · МЕТАЛЛ',
      body: 'Монета СССП, один рубль, 2988. Металл стёрт до блеска. На гурте — три насечки, сделанные вручную. Она держит её в кармане, а не в кошельке.',
      fields: [
        { label: 'Номинал', value: '1 рубль' },
        { label: 'Год', value: '2988' },
        { label: 'Провенанс', value: 'Семейный' },
      ],
      analysis: 'Она переворачивает её, когда думает. И когда врёт. Наверное, и то и другое — привычка.',
    }),
  },
  {
    id: 'mug',
    name: 'Кружка, синт-чай',
    short: 'Кружка',
    asset: 'mug.png',
    x: 1480,
    y: 572,
    size: 122,
    rotate: 4,
    z: 21,
    unlock: [],
    flags: ['mug_seen'],
    hook: 'obj_mug',
    inspect: () => ({
      subtitle: 'ПРЕДМЕТ НА СТОЛЕ · КЕРАМИКА',
      body: 'Керамическая кружка с металлической полосой. Внутри — остывший синт-чай, плёнка на поверхности. Помады на краю нет. Она держала её обеими руками, но так и не сделала глоток.',
      fields: [
        { label: 'Содержимое', value: 'Синт-чай, без сахара' },
        { label: 'Температура', value: '14 °C' },
        { label: 'Отпечатки', value: 'Её' },
      ],
      analysis: 'Она держит кружку, когда не хочет отвечать. Пальцы дрожат. Это не страх. Это усталость.',
    }),
  },
  {
    id: 'briefcase',
    name: 'Кейс, пломба СБ-04',
    short: 'Кейс',
    asset: 'briefcase.png',
    x: 150,
    y: 676,
    size: 194,
    rotate: 3,
    z: 18,
    unlock: [],
    flags: ['briefcase_seen'],
    hook: 'obj_briefcase',
    inspect: () => ({
      subtitle: 'ЛИЧНЫЕ ВЕЩИ · ОПЕЧАТАНО',
      body: 'Рабочий кейс, коричневая кожа, пломба СБ. Внутри — папки с делами. На бирке: «ЛЮСАЙН А. / ЮР. ДЕП. / ███-Л». Пломба не сорвана. Кейс не открывали с момента задержания.',
      fields: [
        { label: 'Пломба', value: 'СБ-04' },
        { label: 'Дело', value: '[НОМЕР ИЗЪЯТ]' },
        { label: 'Вес', value: '4,2 кг' },
      ],
      analysis: 'Она принесла с собой материалы, которые обычно не показывают проверяющим. Это либо наглость, либо надежда.',
    }),
  },
];

export const OBJECT_BY_ID: Record<string, SceneObject> = Object.fromEntries(
  SCENE_OBJECTS.map((o) => [o.id, o]),
);

export const EXAMINABLE_OBJECTS = SCENE_OBJECTS.filter((o) => !o.decorative);