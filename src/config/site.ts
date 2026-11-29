export const SITE_CONFIG = {
  tradeName: 'Jay Zhou',
  designation: {
    en: 'Salesperson',
    zh: '安省持牌地产经纪 (Salesperson)',
  },
  brokerage: 'Net More Real Estate Inc., Brokerage',
  serviceArea: {
    en: 'Greater Toronto Area (GTA), Ontario',
    zh: '安大略省大多伦多地区 (GTA)',
  },
  leadEmail: 'jayzhouexp@gmail.com',
  phoneDisplay: '(226) 978-0866',
  phoneHref: 'tel:+12269780866',
  wechatId: process.env.NEXT_PUBLIC_WECHAT_ID || '',
  wechatQrPath: process.env.NEXT_PUBLIC_WECHAT_QR_PATH || '/wechat-qr.jpg',
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || 'https://calendar.app.google/yauvmDkjYjuzowo6A',
  availabilityNote: {
    en: 'Weekday evenings (6:30–9:30 PM) & weekends for calls/showings; WeChat & email anytime.',
    zh: '工作日傍晚（18:30–21:30）及周末可视频/看房，微信和邮件全天候接收。',
  },
} as const;
