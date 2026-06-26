import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="landing-page">
      <div className="landing-content">
        <div className="brand-icon-lg">
          <i className="fas fa-store"></i>
        </div>
        <h1>
          Shop<span>MS</span>
        </h1>
        <p>Premium shop management system for modern retail businesses</p>
        <div className="deco-line"></div>
        <Link href="/login" className="btn btn-primary btn-lg">
          <i className="fas fa-sign-in-alt"></i> Get Started
        </Link>
      </div>
    </div>
  );
}
