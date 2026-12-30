import Link from '@/i18n/navigation';

export default function NotFound() {
  return (
    <main className="landing-wrap" style={{ padding: '120px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '12px' }}>Page not found</h1>
      <p style={{ marginBottom: '24px', color: '#756b60' }}>The page you are looking for does not exist or has been moved.</p>
      <Link href="/" className="landing-button">
        Back to home
      </Link>
    </main>
  );
}
