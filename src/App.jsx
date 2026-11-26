import { Routes, Route } from 'react-router-dom';

// Placeholder scaffold — real pages (Home, About, Contact, Announcements,
// Events, Clubs, Gallery, admin) come after the design pass. See PLANS.md §4.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Placeholder name="Home" />} />
      <Route path="/about" element={<Placeholder name="About" />} />
      <Route path="/contact" element={<Placeholder name="Contact" />} />
      <Route path="/announcements" element={<Placeholder name="Announcements" />} />
      <Route path="/events" element={<Placeholder name="Events" />} />
      <Route path="/clubs" element={<Placeholder name="Clubs" />} />
      <Route path="/clubs/:slug" element={<Placeholder name="Club" />} />
      <Route path="/gallery" element={<Placeholder name="Gallery" />} />
      <Route path="*" element={<Placeholder name="Not found" />} />
    </Routes>
  );
}

function Placeholder({ name }) {
  return (
    <main style={{ fontFamily: 'system-ui', padding: '4rem 2rem' }}>
      <h1>{name}</h1>
      <p>
        Scaffold placeholder — this page is not designed yet.
        {' '}
        {/* Ordo Librorum (library club) lives at <a href="/library/">/library/</a>, */}
        proxied to the Librarity project.
      </p>
    </main>
  );
}
