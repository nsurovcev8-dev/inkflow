
import { InquiryStatus, BodyPart, Inquiry } from './types';
import { Language } from './translations';

export const MOCK_INQUIRIES: Inquiry[] = [
  {
    id: '1',
    clientName: 'Alex Rivera',
    clientContact: '@arivera_ink',
    description: 'Traditional style dragon on the forearm with red and black scales.',
    budget: '$300 - $500',
    sizeCm: 15,
    bodyPart: BodyPart.ARMS,
    photos: [
      'https://picsum.photos/seed/tattoo1/400/400',
      'https://picsum.photos/seed/tattoo2/400/400',
      'https://picsum.photos/seed/tattoo3/400/400'
    ],
    status: InquiryStatus.PENDING,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '2',
    clientName: 'Sarah Jenkins',
    clientContact: '+1234567890',
    description: 'Minimalist floral pattern for the ankle. Very fine lines.',
    budget: '$100 - $200',
    sizeCm: 5,
    bodyPart: BodyPart.LEGS,
    photos: [
      'https://picsum.photos/seed/tattoo4/400/400',
      'https://picsum.photos/seed/tattoo5/400/400'
    ],
    status: InquiryStatus.PENDING,
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  }
];

export const getBudgetOptions = (lang: Language) => {
  switch (lang) {
    case 'ru':
      return ['10 000 - 20 000 ₽', '20 000 - 50 000 ₽', '50 000 - 100 000 ₽', '100 000+ ₽', 'Открыт к предложениям'];
    case 'vi':
      return ['1.000.000 - 3.000.000 ₫', '3.000.000 - 10.000.000 ₫', '10.000.000 - 30.000.000 ₫', '30.000.000 ₫+', 'Thương lượng'];
    case 'zh':
      return ['¥500 - ¥2,000', '¥2,000 - ¥5,000', '¥5,000 - ¥10,000', '¥10,000+', '可面议'];
    case 'ko':
      return ['₩100,000 - ₩300,000', '₩300,000 - ₩1,000,000', '₩1,000,000 - ₩3,000,000', '₩3,000,000+', '협의 가능'];
    default:
      return ['$100 - $200', '$200 - $500', '$500 - $1000', '$1000+', 'Open to suggestions'];
  }
};

export const getHealingMilestones = (lang: Language) => {
  const translations = {
    ru: [
      { day: 1, task: 'Бережная промывка', description: 'Аккуратно промойте татуировку теплой водой с антибактериальным мылом.' },
      { day: 4, task: 'Снятие пленки', description: 'Осторожно снимите защитную пленку под проточной водой.' },
      { day: 14, task: 'Фото зажившей работы', description: 'Татуировка должна почти зажить. Отправьте фото мастеру!' }
    ],
    vi: [
      { day: 1, task: 'Rửa nhẹ nhàng', description: 'Rửa sạch hình xăm nhẹ nhàng bằng nước ấm và xà phòng kháng khuẩn.' },
      { day: 4, task: 'Gỡ màng bảo vệ', description: 'Cẩn thận gỡ màng bảo vệ dưới vòi nước chảy.' },
      { day: 14, task: 'Chụp ảnh lành', description: 'Hình xăm gần như đã lành. Hãy gửi ảnh cho nghệ sĩ của bạn!' }
    ],
    zh: [
      { day: 1, task: '轻轻清洗', description: '使用温水和抗菌肥皂轻轻清洗纹身。' },
      { day: 4, task: '移除保护膜', description: '在流水下小心地移除保护膜。' },
      { day: 14, task: '愈合照片', description: '纹身应该基本愈合。请发送照片给您的纹身师！' }
    ],
    ko: [
      { day: 1, task: '부드러운 세척', description: '미온수와 항균 비누를 사용하여 타투 부위를 부드럽게 씻어주세요.' },
      { day: 4, task: '보호 필름 제거', description: '흐르는 물 아래에서 보호 필름을 조심스럽게 제거하세요.' },
      { day: 14, task: '완치 사진 전송', description: '타투가 거의 다 아물었을 시기입니다. 아티스트에게 사진을 보내주세요!' }
    ],
    en: [
      { day: 1, task: 'Gentle Wash', description: 'Gently wash with lukewarm water and antibacterial soap.' },
      { day: 4, task: 'Remove Film', description: 'Carefully remove the protective film under running water.' },
      { day: 14, task: 'Healed Photo', description: 'Tattoo should be mostly healed. Send a photo to your artist!' }
    ]
  };
  return translations[lang] || translations.en;
};

export const getDeclineTemplates = (lang: Language) => {
  const templates = {
    ru: ['Стилистическое несовпадение — я не работаю в этом стиле.', 'Бюджет слишком мал для такой сложности.', 'Запись полностью забита на ближайшие 3 месяца.', 'Неудачное место — я не делаю тату на этой части тела.'],
    vi: ['Không phù hợp phong cách - Tôi không làm phong cách này.', 'Ngân sách quá thấp so với độ phức tạp yêu cầu.', 'Lịch làm việc đã kín trong 3 tháng tới.', 'Vị trí cơ thể - Tôi không xăm ở vị trí này.'],
    zh: ['风格不匹配 - 我不接这种风格。', '预算过低，无法满足复杂度要求。', '未来3个月的预约已满。', '身体部位原因 - 我不在该部位进行纹身。'],
    ko: ['스타일 불일치 - 해당 스타일은 작업하지 않습니다.', '요청하신 난이도에 비해 예산이 너무 낮습니다.', '향후 3개월간 예약이 모두 찼습니다.', '작업 불가 부위 - 해당 신체 부위에는 작업하지 않습니다.', '기타 이유로 작업이 어렵습니다.'],
    en: ['Stylistic mismatch - I don\'t work in this style.', 'Budget too low for the requested complexity.', 'Schedule fully booked for the next 3 months.', 'Anatomic location - I don\'t tattoo this part of the body.', 'Other priorities at the moment.']
  };
  return templates[lang] || templates.en;
};
