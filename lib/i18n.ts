import type { Category, Lang, OrderStatus } from './types'

const uz = {
  shop: "Do'kon", cart: 'Savat', info: "Ma'lumot", admin: 'Admin',
  search: 'Zapchast nomi yoki artikuli', clear: 'Tozalash', back: 'Orqaga', close: 'Yopish',
  pickCar: 'Mashinangizni tanlang', pickCarHint: 'Faqat unga mos zapchastlar chiqadi', myCar: 'Mening mashinam', change: "O'zgartirish",
  removeCar: 'Mashinani olib tashlash', brand: 'Marka', model: 'Model', year: 'Yil', allBrands: 'Markani tanlang', pickModel: 'Modelni tanlang', pickYear: 'Yilini tanlang',
  findCar: 'Model nomi', noCar: "Bunday model topilmadi. Do'kon bilan bog'laning.",
  categories: 'Kategoriyalar', allParts: 'Barcha zapchastlar', partsFor: (c: string) => `${c} uchun zapchastlar`, all: 'Hammasi',
  nothing: 'Hech narsa topilmadi', nothingHint: "Boshqa so'z bilan qidiring yoki filtrni olib tashlang.", resetFilters: 'Filtrlarni tozalash',
  noProducts: "Hozircha mahsulot yo'q", noProductsHint: "Tez orada qo'shiladi.",
  add: "Savatga qo'shish", inCart: 'Savatda', goCart: "Savatga o'tish", out: 'Sotuvda yo\'q', less: 'Kamaytirish', more: "Ko'paytirish",
  fits: (c: string) => `${c} ga mos`, notFits: (c: string) => `${c} ga mos emas`, universal: 'Barcha mashinalarga mos', checkFit: 'Mosligini bilish uchun mashinangizni tanlang',
  fitsList: 'Mos mashinalar', maker: 'Ishlab chiqaruvchi', sku: 'Artikul', about: 'Tavsif', yearsAll: 'barcha yillar',
  emptyCart: "Savat bo'sh", emptyCartHint: "Kerakli zapchastni tanlab, savatga qo'shing.", toShop: "Do'konga o'tish",
  goods: 'Mahsulotlar', delivery: 'Yetkazib berish', free: 'Bepul', negotiable: 'Kelishiladi', total: 'Jami',
  toCheckout: 'Rasmiylashtirish', checkout: 'Buyurtma berish', unavailableItem: "Sotuvda yo'q, savatdan olib tashlang",
  remove: 'Olib tashlash', contact: "Aloqa ma'lumotlari", name: 'Ismingiz', phone: 'Telefon raqam', useTgPhone: 'Telegramdagi raqamimni olish',
  address: 'Yetkazish manzili', addressPh: "Tuman, ko'cha, uy, mo'ljal", sendLocation: "Joylashuvni qo'shish", locationAdded: "Joylashuv qo'shildi", locationFail: "Joylashuv olinmadi. Manzilni yozib qoldiring.",
  comment: 'Izoh', optional: 'ixtiyoriy', payment: "To'lov usuli", cash: 'Naqd', cashHint: 'Kuryerga yetkazilganda', card: "Karta orqali o'tkazma", cardHint: "Karta raqami buyurtmadan keyin chiqadi",
  place: 'Buyurtma berish', placing: 'Yuborilmoqda',
  placed: 'Buyurtma qabul qilindi', placedHint: "Tez orada siz bilan bog'lanamiz.",
  transferTo: "Shu kartaga o'tkazing", copy: 'Nusxalash', copied: 'Nusxalandi', sendReceipt: 'Chekni yuborish', receiptHint: "O'tkazgandan keyin chek rasmini yuboring.", receiptSent: 'Chek yuborildi', receiptPending: (n: number) => `№${n} buyurtma to'lov chekini kutmoqda`, pay: "To'lash",
  deliveryExtra: "Yetkazib berish narxi alohida kelishiladi.", sending: 'Yuborilmoqda', continueShopping: 'Xaridni davom ettirish',
  callUs: "Qo'ng'iroq qilish", writeUs: 'Telegramda yozish', city: 'Yetkazish hududi', hours: 'Ish vaqti', language: 'Til', noInfo: "Do'kon hali aloqa ma'lumotlarini kiritmagan.",
  retry: 'Qayta urinish', loadFail: "Ma'lumot yuklanmadi", loadFailHint: 'Internet aloqasini tekshiring.', loading: 'Yuklanmoqda',
  err: {
    unauthorized: "Buyurtma berish uchun ilovani Telegram bot orqali oching. Telegramda bo'lsangiz, ilovani yopib qayta oching.",
    not_configured: "Buyurtma qabul qilish hali sozlanmagan. Do'kon bilan bog'laning.",
    required_name: 'Ismingizni yozing.', required_phone: 'Telefon raqamingizni yozing.', invalid_phone: "Telefon raqam to'liq emas. Masalan: +998 90 123 45 67.",
    required_address: 'Yetkazish manzilini yozing.', unavailable: "Savatdagi ba'zi mahsulotlar sotuvda qolmadi. Savatni tekshiring.",
    price_changed: "Narx o'zgardi. Savatdagi yangi narxni tekshirib, qayta yuboring.", too_many: "Juda ko'p buyurtma yuborildi. 10 daqiqadan keyin urinib ko'ring.",
    no_card: "Karta orqali to'lov hozir ishlamayapti. Naqd to'lovni tanlang.", image_too_big: 'Rasm hajmi juda katta. Boshqa rasm tanlang.', bad_image: "Bu faylni ochib bo'lmadi. JPG yoki PNG rasm tanlang.",
    network: "Internet aloqasi yo'q. Tekshirib, qayta urinib ko'ring.", other: "Xatolik yuz berdi. Qayta urinib ko'ring.",
  } as Record<string, string>,
}
type Dict = typeof uz

const ru: Dict = {
  shop: 'Магазин', cart: 'Корзина', info: 'Инфо', admin: 'Админ',
  search: 'Название или артикул', clear: 'Очистить', back: 'Назад', close: 'Закрыть',
  pickCar: 'Выберите машину', pickCarHint: 'Покажем только подходящие запчасти', myCar: 'Моя машина', change: 'Изменить',
  removeCar: 'Убрать машину', brand: 'Марка', model: 'Модель', year: 'Год', allBrands: 'Выберите марку', pickModel: 'Выберите модель', pickYear: 'Выберите год',
  findCar: 'Название модели', noCar: 'Такой модели нет. Свяжитесь с магазином.',
  categories: 'Категории', allParts: 'Все запчасти', partsFor: (c) => `Запчасти для ${c}`, all: 'Все',
  nothing: 'Ничего не найдено', nothingHint: 'Попробуйте другой запрос или сбросьте фильтры.', resetFilters: 'Сбросить фильтры',
  noProducts: 'Товаров пока нет', noProductsHint: 'Скоро появятся.',
  add: 'В корзину', inCart: 'В корзине', goCart: 'Перейти в корзину', out: 'Нет в наличии', less: 'Меньше', more: 'Больше',
  fits: (c) => `Подходит для ${c}`, notFits: (c) => `Не подходит для ${c}`, universal: 'Подходит для всех машин', checkFit: 'Выберите машину, чтобы проверить совместимость',
  fitsList: 'Подходит для', maker: 'Производитель', sku: 'Артикул', about: 'Описание', yearsAll: 'все годы',
  emptyCart: 'Корзина пуста', emptyCartHint: 'Выберите запчасть и добавьте её в корзину.', toShop: 'В магазин',
  goods: 'Товары', delivery: 'Доставка', free: 'Бесплатно', negotiable: 'По договорённости', total: 'Итого',
  toCheckout: 'Оформить', checkout: 'Оформление', unavailableItem: 'Нет в наличии, уберите из корзины',
  remove: 'Убрать', contact: 'Контактные данные', name: 'Ваше имя', phone: 'Номер телефона', useTgPhone: 'Взять номер из Telegram',
  address: 'Адрес доставки', addressPh: 'Район, улица, дом, ориентир', sendLocation: 'Добавить геопозицию', locationAdded: 'Геопозиция добавлена', locationFail: 'Не удалось получить геопозицию. Напишите адрес текстом.',
  comment: 'Комментарий', optional: 'необязательно', payment: 'Способ оплаты', cash: 'Наличные', cashHint: 'Курьеру при получении', card: 'Перевод на карту', cardHint: 'Номер карты появится после заказа',
  place: 'Заказать', placing: 'Отправляем',
  placed: 'Заказ принят', placedHint: 'Скоро свяжемся с вами.',
  transferTo: 'Переведите на карту', copy: 'Скопировать', copied: 'Скопировано', sendReceipt: 'Отправить чек', receiptHint: 'После перевода отправьте фото чека.', receiptSent: 'Чек отправлен', receiptPending: (n) => `Заказ №${n} ждёт чек об оплате`, pay: 'Оплатить',
  deliveryExtra: 'Стоимость доставки согласуем отдельно.', sending: 'Отправляем', continueShopping: 'Продолжить покупки',
  callUs: 'Позвонить', writeUs: 'Написать в Telegram', city: 'Зона доставки', hours: 'Время работы', language: 'Язык', noInfo: 'Магазин ещё не указал контакты.',
  retry: 'Повторить', loadFail: 'Не удалось загрузить', loadFailHint: 'Проверьте подключение к интернету.', loading: 'Загрузка',
  err: {
    unauthorized: 'Чтобы оформить заказ, откройте приложение через Telegram-бота. Если вы уже в Telegram, закройте приложение и откройте снова.',
    not_configured: 'Приём заказов ещё не настроен. Свяжитесь с магазином.',
    required_name: 'Укажите имя.', required_phone: 'Укажите номер телефона.', invalid_phone: 'Номер телефона неполный. Например: +998 90 123 45 67.',
    required_address: 'Укажите адрес доставки.', unavailable: 'Некоторых товаров уже нет в наличии. Проверьте корзину.',
    price_changed: 'Цена изменилась. Проверьте корзину и отправьте ещё раз.', too_many: 'Слишком много заказов. Попробуйте через 10 минут.',
    no_card: 'Оплата картой сейчас недоступна. Выберите наличные.', image_too_big: 'Файл слишком большой. Выберите другое фото.', bad_image: 'Не удалось открыть файл. Выберите фото JPG или PNG.',
    network: 'Нет подключения к интернету. Проверьте и повторите.', other: 'Произошла ошибка. Попробуйте ещё раз.',
  },
}

export const dict: Record<Lang, Dict> = { uz, ru }
export type { Dict }

export const CAT_NAMES: Record<Category, Record<Lang, string>> = {
  engine: { uz: 'Dvigatel', ru: 'Двигатель' },
  brakes: { uz: 'Tormoz', ru: 'Тормоза' },
  suspension: { uz: 'Xodovoy', ru: 'Ходовая' },
  electric: { uz: 'Elektrika', ru: 'Электрика' },
  filters: { uz: 'Filtrlar', ru: 'Фильтры' },
  oils: { uz: 'Moylar', ru: 'Масла' },
  body: { uz: 'Kuzov', ru: 'Кузов' },
  tires: { uz: 'Shinalar', ru: 'Шины' },
}

/** Admin bo'limi faqat do'kon egasi uchun, shuning uchun u faqat o'zbekcha. */
export const STATUS: Record<OrderStatus, string> = { new: 'Yangi', accepted: 'Qabul qilingan', done: 'Yetkazilgan', cancelled: 'Bekor qilingan' }
export const ADMIN_ERR: Record<string, string> = {
  required_name: "Nomini (o'zbekcha) yozing.", invalid_price: "Narxni raqam bilan yozing.", required_fits: "Kamida bitta mashina tanlang yoki «Barcha mashinalarga mos» ni yoqing.",
  invalid_year: "Yil noto'g'ri. Masalan: 2015.", invalid_card: "Karta raqami 16 ta raqamdan iborat bo'lishi kerak.", invalid_telegram: "Telegram nomi noto'g'ri. Masalan: @dokonim.",
  invalid_delivery: "Yetkazish narxini raqam bilan yozing.", car_exists: "Bu model ro'yxatda bor.", car_used: "Bu modelga bog'langan mahsulotlar bor. Avval ularni o'zgartiring.",
  required_brand: 'Markani yozing.', required_model: 'Modelni yozing.', forbidden: "Bu bo'lim faqat admin uchun.", not_found: "Topilmadi. Sahifani yangilang.",
  unauthorized: 'Sessiya tugadi. Ilovani yopib, qayta oching.',
}

export function price(n: number, lang: Lang) {
  return `${String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0${lang === 'uz' ? "so'm" : 'сум'}`
}
