import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import PageTransition from './PageTransition.jsx';

export default function PublicLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <Navbar />
      <main style={{ minHeight: '70vh' }}>
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </>
  );
}
