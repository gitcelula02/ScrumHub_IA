import { createFileRoute } from '@tanstack/react-router';
import { RegisterView } from '@/views/RegisterView';

export const Route = createFileRoute('/register')({
  component: RegisterView,
});
