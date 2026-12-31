import { AffordabilityCalculator } from '@/components/AffordabilityCalculator';

export const metadata = {
  title: '购房预算计算器 | GTA Home Affordability Calculator · Jay Zhou',
  description: '根据家庭年薪和首付，估算多伦多购房预算和月供。Estimate your GTA home budget and mortgage payments from your income and down payment.',
};

export default function BudgetPage() {
  return <AffordabilityCalculator />;
}
