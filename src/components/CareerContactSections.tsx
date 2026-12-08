import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';

interface CareerContactSectionsProps {
  onNavigateSection: (sectionId: string) => void;
}

export default function CareerContactSections({
  onNavigateSection,
}: CareerContactSectionsProps) {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    service: 'WordPress & Elementor Pro Website',
    budget: '$1,500 – $4,000',
    brief: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const handleDispatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.brief.trim()) {
      setFormError('Please complete your name, email address, and project brief.');
      return;
    }
    setFormError('');
    setSubmitted(true);
  };

  return (
    <>
      {/* SECTION 12: GLOBAL DISPATCH CONTACT TERMINAL & FOOTER (Deep Burgundy Void) */}
      <section
        id="section-contact"
        className="bg-[#18050E] text-[#F7F3EC] pt-20 lg:pt-28 pb-12"
      >
        <div className="mx-auto max-w-[1380px] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="font-mono-spec text-xs tracking-[0.14em] text-[#D8C3A5]">
                12. GLOBAL DISPATCH · CONTACT TERMINAL
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F7F3EC] mt-2 text-balance">
                Ready to Ship Your Next Flagship Website?
              </h2>
              <p className="mt-4 text-base text-[#E6DDD0]/90 leading-relaxed">
                Whether you need a bespoke WordPress & Elementor Pro site, a high-converting WooCommerce flagship, or technical SEO & custom frontend engineering, send your project manifest below.
              </p>

              <div className="mt-8 space-y-4 border-t border-[#D8C3A5]/15 pt-6">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#D8C3A5] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#D8C3A5]">Direct Email</p>
                    <a
                      href={`mailto:${DEVELOPER_PROFILE.email}`}
                      className="font-mono-spec text-sm font-semibold text-[#F7F3EC] hover:text-[#D8C3A5] transition-colors"
                    >
                      {DEVELOPER_PROFILE.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#D8C3A5] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#D8C3A5]">Availability & Timezone</p>
                    <p className="text-sm text-[#F7F3EC]">
                      {DEVELOPER_PROFILE.availability}
                    </p>
                    <p className="text-xs text-[#E6DDD0]/75 mt-0.5">
                      {DEVELOPER_PROFILE.timezone}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#D8C3A5]/25 bg-[#240714] p-7 sm:p-9">
                {submitted ? (
                  <div className="py-10 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#D8C3A5]" />
                    <h3 className="font-display text-3xl font-bold text-[#F7F3EC] mt-4">
                      Project Brief Dispatched
                    </h3>
                    <p className="mt-2 max-w-md mx-auto text-sm text-[#E6DDD0] leading-relaxed">
                      Thank you, {formState.name}. Your inquiry for{' '}
                      <span className="text-[#D8C3A5]">{formState.service}</span> has been logged. Aleena Fatima responds to all global briefs within 24 hours via{' '}
                      <span className="font-mono-spec">{DEVELOPER_PROFILE.email}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormState({
                          name: '',
                          email: '',
                          service: 'WordPress & Elementor Pro Website',
                          budget: '$1,500 – $4,000',
                          brief: '',
                        });
                      }}
                      className="mt-6 rounded-lg border border-[#D8C3A5]/30 px-5 py-2.5 text-xs font-semibold text-[#D8C3A5] hover:bg-[#4A102A] hover:text-[#F7F3EC] transition-colors cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleDispatchSubmit} className="space-y-5" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-[#D8C3A5] mb-1.5"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={formState.name}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="e.g. Julian Vance"
                          className="w-full rounded-lg border border-[#D8C3A5]/25 bg-[#18050E] px-4 py-2.5 text-sm text-[#F7F3EC] placeholder:text-[#D8C3A5]/45 focus:border-[#D8C3A5] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[#D8C3A5] mb-1.5"
                        >
                          Work Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={formState.email}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="you@company.com"
                          className="w-full rounded-lg border border-[#D8C3A5]/25 bg-[#18050E] px-4 py-2.5 text-sm text-[#F7F3EC] placeholder:text-[#D8C3A5]/45 focus:border-[#D8C3A5] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-service"
                          className="block text-xs font-medium text-[#D8C3A5] mb-1.5"
                        >
                          Primary Scope
                        </label>
                        <select
                          id="contact-service"
                          value={formState.service}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, service: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#D8C3A5]/25 bg-[#18050E] px-4 py-2.5 text-sm text-[#F7F3EC] focus:border-[#D8C3A5] focus:outline-none"
                        >
                          <option>WordPress & Elementor Pro Website</option>
                          <option>WooCommerce Storefront Build</option>
                          <option>Custom HTML / CSS / JavaScript Frontend</option>
                          <option>Technical SEO & Speed Optimization</option>
                          <option>AI-Augmented Prototype (Claude / Codex)</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-budget"
                          className="block text-xs font-medium text-[#D8C3A5] mb-1.5"
                        >
                          Estimated Budget
                        </label>
                        <select
                          id="contact-budget"
                          value={formState.budget}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, budget: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#D8C3A5]/25 bg-[#18050E] px-4 py-2.5 text-sm text-[#F7F3EC] focus:border-[#D8C3A5] focus:outline-none"
                        >
                          <option>$1,000 – $1,500</option>
                          <option>$1,500 – $4,000</option>
                          <option>$4,000 – $8,000+</option>
                          <option>Monthly Dev Retainer</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-brief"
                        className="block text-xs font-medium text-[#D8C3A5] mb-1.5"
                      >
                        Project Brief & Target Launch Window
                      </label>
                      <textarea
                        id="contact-brief"
                        rows={4}
                        required
                        value={formState.brief}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, brief: e.target.value }))
                        }
                        placeholder="Share your goals, key pages, e-commerce requirements, or existing website URL..."
                        className="w-full rounded-lg border border-[#D8C3A5]/25 bg-[#18050E] px-4 py-3 text-sm text-[#F7F3EC] placeholder:text-[#D8C3A5]/45 focus:border-[#D8C3A5] focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs font-medium text-[#F5A3B7]">
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <a
                        href={`mailto:${DEVELOPER_PROFILE.email}?subject=Project%20Inquiry%20for%20Aleena%20Fatima`}
                        className="text-xs text-[#D8C3A5] hover:text-[#F7F3EC] underline underline-offset-4"
                      >
                        Or email {DEVELOPER_PROFILE.email} directly
                      </a>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#D8C3A5] px-6 py-3 text-sm font-semibold text-[#240714] hover:bg-[#F7F3EC] transition-colors cursor-pointer"
                      >
                        <span>Dispatch Inquiry</span>
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Quiet Architectural Footer */}
          <footer className="mt-20 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#D8C3A5]/15 pt-8 text-xs text-[#D8C3A5]/80">
            <p>© 2026 Aleena Fatima · Website Developer. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigateSection('section-depot')}
                className="hover:text-[#F7F3EC] transition-colors cursor-pointer"
              >
                Back to 3D Depot
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('section-projects')}
                className="hover:text-[#F7F3EC] transition-colors cursor-pointer"
              >
                Projects
              </button>
              <a
                href={`mailto:${DEVELOPER_PROFILE.email}`}
                className="hover:text-[#F7F3EC] transition-colors"
              >
                {DEVELOPER_PROFILE.email}
              </a>
            </div>
          </footer>
        </div>
      </section>
    </>
  );
}
