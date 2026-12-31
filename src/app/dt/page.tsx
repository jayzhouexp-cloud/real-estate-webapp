import { AffordabilityCalculator } from '@/components/AffordabilityCalculator';

export const metadata = {
  title: 'DT 上班，年薪 10 万或 15 万能买多少钱的房子？ | Jay Zhou',
  description: '试算金融区和北约克两套 43 万公寓，换成你的年薪、首付和车贷，估算每月开销和购房预算。',
  alternates: { canonical: 'https://www.jayzhou.ca/tools/affordability' },
};

export default function DowntownVideoPage() {
  return <AffordabilityCalculator video />;
}
