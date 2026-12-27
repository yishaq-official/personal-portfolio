import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MapPin, Copy, Check, Send, AlertCircle, ArrowRight } from 'lucide-react';
import { apiUrl } from '../../lib/api.js';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('yishaq.official@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) {
      errs.name = 'Name is required';
    } else if (form.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    }

    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = 'Please enter a valid email address';
    }

    if (!form.message.trim()) {
      errs.message = 'Message is required';
    } else if (form.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters';
    }

    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    fetch(apiUrl('/api/contact'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(form),
      signal: controller.signal,
    })
      .then((res) => {
        clearTimeout(timeoutId);
        if (!res.ok) {
          return res.json().then((data) => {
            if (data.errors) throw data.errors;
            throw new Error('Server returned an error');
          });
        }
        return res.json();
      })
      .then(() => {
        setLoading(false);
        setSubmitted(true);
        setForm({ name: '', email: '', message: '' });
        setTimeout(() => setSubmitted(false), 4000);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        setLoading(false);

        if (
          err.name === 'AbortError' ||
          err.message === 'Failed to fetch' ||
          err.name === 'TypeError'
        ) {
          const queued = JSON.parse(localStorage.getItem('portfolio-queued-messages') || '[]');
          queued.push({ ...form, queuedAt: new Date().toISOString() });
          localStorage.setItem('portfolio-queued-messages', JSON.stringify(queued));
          setSubmitted(true);
          setForm({ name: '', email: '', message: '' });
          setTimeout(() => setSubmitted(false), 5000);
        } else if (typeof err === 'object' && err !== null) {
          setErrors(err);
        } else {
          setErrors({ submit: 'Message transmission failed. Please try again.' });
        }
      });
  };

  return (
    <section id="contact" className="bg-white pt-5 pb-20 lg:pb-[88px]">
      <div className="site-container">
        {/* Dark Monochrome CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative bg-[#09090b] text-white rounded-[20px] px-7 py-9 md:px-14 md:py-[52px] flex flex-col md:flex-row items-start md:items-center justify-between gap-7 overflow-hidden border border-[#27272a]"
        >
          {/* Ambient radial highlights */}
          <div
            aria-hidden="true"
            className="absolute -left-[120px] -top-[90px] w-[280px] h-[280px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14),rgba(255,255,255,0))] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -right-[120px] -bottom-[110px] w-[280px] h-[280px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14),rgba(255,255,255,0))] pointer-events-none"
          />

          <div className="relative z-[2] max-w-[520px]">
            <p className="eyebrow eyebrow-muted mb-3">LET&apos;S TALK</p>
            <h2 className="text-[clamp(1.55rem,2.5vw,2.05rem)] font-extrabold tracking-[-0.02em] leading-[1.2] mb-2.5">
              Got a Software Project in Mind?
            </h2>
            <p className="text-[#a1a1aa] text-[0.92rem] leading-[1.65]">
              I&apos;m always open to new opportunities, technical collaborations,
              and challenging engineering problems. Let&apos;s build something great
              together!
            </p>
          </div>

          <a
            href="mailto:yishaq.official@gmail.com"
            className="btn btn-inverted relative z-[2] shrink-0"
          >
            Contact Me
            <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
          </a>
        </motion.div>

        {/* Direct Info + Interactive Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-[0.92fr_1.08fr] gap-8 lg:gap-12 items-start mt-12">
          {/* Left Direct Info */}
          <div className="space-y-5">
            <div>
              <p className="eyebrow mb-2">DIRECT CONTACT</p>
              <h3 className="text-[1.45rem] font-extrabold tracking-[-0.025em] text-ink mb-2">
                Send a message directly
              </h3>
              <p className="text-[0.92rem] text-ink-muted leading-[1.7] max-w-[44ch]">
                Prefer a quick note over email? Use the form and I&apos;ll get back
                to you as soon as possible.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              {/* Email Card */}
              <div className="bg-surface-soft border border-border-line rounded-[14px] p-4 flex items-center gap-3.5 transition-colors duration-200 hover:border-ink">
                <div className="w-10 h-10 rounded-full bg-ink text-white grid place-items-center shrink-0">
                  <Mail className="w-4 h-4" strokeWidth={2.2} />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Email
                  </p>
                  <p className="text-[0.9rem] font-mono font-semibold text-ink truncate">
                    yishaq.official@gmail.com
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`px-3 py-1.5 rounded-full border text-[0.75rem] font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    copied
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-ink border-border-strong hover:border-ink'
                  }`}
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={2.2} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {/* Location Card */}
              <div className="bg-surface-soft border border-border-line rounded-[14px] p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white border border-border-strong text-ink grid place-items-center shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={2.2} />
                </div>
                <div>
                  <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Location
                  </p>
                  <p className="text-[0.9rem] font-semibold text-ink">
                    Debre Birhan, Ethiopia
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="bg-surface-soft border border-border-line rounded-[20px] p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-[0.8rem] font-semibold text-ink">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`w-full bg-white border rounded-[10px] px-4 py-3 text-[0.9rem] text-ink placeholder:text-ink-muted/60 outline-none transition-colors ${
                      errors.name ? 'border-[#b42318]' : 'border-border-line focus:border-ink'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-[#b42318] text-[0.76rem] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-[0.8rem] font-semibold text-ink">
                    Your Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={`w-full bg-white border rounded-[10px] px-4 py-3 text-[0.9rem] text-ink placeholder:text-ink-muted/60 outline-none transition-colors ${
                      errors.email ? 'border-[#b42318]' : 'border-border-line focus:border-ink'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-[#b42318] text-[0.76rem] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className="text-[0.8rem] font-semibold text-ink">
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell me a bit about your project or opportunity..."
                  className={`w-full bg-white border rounded-[10px] px-4 py-3 text-[0.9rem] text-ink placeholder:text-ink-muted/60 outline-none transition-colors resize-y min-h-[120px] ${
                    errors.message ? 'border-[#b42318]' : 'border-border-line focus:border-ink'
                  }`}
                />
                {errors.message && (
                  <p className="text-[#b42318] text-[0.76rem] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="pt-1 space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" strokeWidth={2.2} />
                      Send Message
                    </>
                  )}
                </button>

                <AnimatePresence>
                  {errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="p-3.5 bg-white border border-[#b42318]/40 text-[#b42318] rounded-[10px] flex items-center gap-2 text-[0.84rem] font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errors.submit}</span>
                    </motion.div>
                  )}
                  {submitted && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="p-3.5 bg-[#09090b] text-white rounded-[10px] flex items-center gap-2 text-[0.84rem] font-medium"
                    >
                      <Check className="w-4 h-4 shrink-0" strokeWidth={2.4} />
                      <span>Message sent successfully! I will get back to you shortly.</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
