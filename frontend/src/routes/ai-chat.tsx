import { createFileRoute } from '@tanstack/react-router';
import { AIChatView } from '@/views/AIChatView';

export const Route = createFileRoute('/ai-chat')({
  component: AIChatView,
});
