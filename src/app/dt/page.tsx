import { AffordabilityCalculator } from '@/components/AffordabilityCalculator';

export const metadata = {
  title: 'DT 上班，年薪 10 万或 15 万能买多少钱的房子？ | Jay Zhou',
  description: '输入年薪和首付，估算购房预算。比较金融区和北约克两套 43 万公寓的住房和通勤开销。',
  alternates: { canonical: 'https://www.jayzhou.ca/tools/affordability' },
};

export default function DowntownVideoPage() {
  return <AffordabilityCalculator video />;
}
