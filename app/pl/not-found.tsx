import Link from '@/i18n/navigation';

export default function NotFound() {
  return (
    <main className="landing-wrap" style={{ padding: '120px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '12px' }}>Nie znaleziono strony</h1>
      <p style={{ marginBottom: '24px', color: '#756b60' }}>Strona, której szukasz, nie istnieje lub została przeniesiona.</p>
      <Link href="/" className="landing-button">
        Wróć na stronę główną
      </Link>
    </main>
  );
}
