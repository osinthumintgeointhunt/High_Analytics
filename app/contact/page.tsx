import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact-form';

export const metadata: Metadata = { title: 'Контакты' };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-4 max-w-[640px]">
        Нужна более глубокая аналитика для вашего бизнеса?
      </h1>
      <ContactForm />
    </div>
  );
}
