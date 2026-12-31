import { AffordabilityCalculator } from '@/components/AffordabilityCalculator';

export const metadata = {
  title: '购房预算计算器 | GTA Home Affordability Calculator · Jay Zhou',
  description: '根据家庭年薪、首付和每月负债，估算多伦多购房预算和月供。Estimate a GTA home budget with Canadian mortgage stress-test rules.',
};

export default function BudgetPage() {
  return <AffordabilityCalculator />;
}
