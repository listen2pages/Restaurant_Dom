import Link from '@/i18n/navigation';

export default function NotFound() {
  return (
    <main className="landing-wrap" style={{ padding: '120px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '12px' }}>Страница не найдена</h1>
      <p style={{ marginBottom: '24px', color: '#756b60' }}>Страница, которую вы ищете, не существует или была перемещена.</p>
      <Link href="/" className="landing-button">
        На главную
      </Link>
    </main>
  );
}
