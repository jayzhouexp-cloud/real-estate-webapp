'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminCmaRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/leads');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600 text-sm">
      正在跳转到意向客户记录看板 (/admin/leads)...
    </div>
  );
}
