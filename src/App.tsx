/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback } from 'react';
import CareerContactSections from './components/CareerContactSections';
import DepotViewport from './components/DepotViewport';
import Navbar from './components/Navbar';

export default function App() {
  const handleNavigateSection = useCallback((sectionId: string) => {
    const el =
      document.getElementById(sectionId) ??
      document.getElementById(sectionId === 'section-depot' ? 'section-depot' : 'section-contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#18050E] text-[#F7F3EC]">
      <Navbar onNavigateSection={handleNavigateSection} />
      <main>
        <DepotViewport onNavigateSection={handleNavigateSection} />
        <CareerContactSections onNavigateSection={handleNavigateSection} />
      </main>
    </div>
  );
}
