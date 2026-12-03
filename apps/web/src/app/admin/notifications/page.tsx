import { requireAdminAuth } from '@/lib/adminAuthGuard';
import AdminNotificationsClient from './AdminNotificationsClient';

export default function AdminNotificationsPage() {
  requireAdminAuth();
  return <AdminNotificationsClient />;
}
