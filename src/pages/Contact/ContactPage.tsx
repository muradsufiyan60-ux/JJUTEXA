import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  Share2,
  Video,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { isValidEmail } from '../../utils/validation';

export const ContactPage: React.FC = () => {
  const { settings, submitContactMessage } = useAppData();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const socials = [
    { label: 'Telegram', url: settings.socialLinks.telegram, icon: Send },
    { label: 'YouTube', url: settings.socialLinks.youtube, icon: Video },
    { label: 'TikTok', url: settings.socialLinks.tiktok, icon: Share2 },
    { label: 'LinkedIn', url: settings.socialLinks.linkedin, icon: ExternalLink },
    { label: 'Facebook', url: settings.socialLinks.facebook, icon: ExternalLink },
    { label: 'GitHub', url: settings.socialLinks.github, icon: ExternalLink },
  ].filter((item) => Boolean(item.url && item.url.trim()));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a message subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter at least 10 characters in your message.');
      return;
    }

    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Your message could not be sent. Please try again shortly.');
    }
  };

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            Reach Out
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            Contact {settings.abbreviation}
          </h1>
          <p className="mt-4 max-w-3xl text-base text-slate-300">
            Connect with the Jigjiga University Technological Explorers Association regarding
            student partnerships, workshops, hackathons, or membership questions.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Contact Channels */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-neutral-200 bg-[#F6F8FB] p-6">
                <h2 className="text-xl font-bold text-[#0B1F3B]">Official Channels</h2>
                <div className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#3B8BFF] shadow-sm">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5B6B7F]">Location</p>
                      <p className="font-semibold text-[#0B1F3B]">{settings.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#3B8BFF] shadow-sm">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5B6B7F]">Phone</p>
                      <a
                        href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                        className="font-semibold text-[#0B1F3B] hover:text-[#3B8BFF]"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#3B8BFF] shadow-sm">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5B6B7F]">Email</p>
                      <a
                        href={`mailto:${settings.contactEmail || 'jjutexa@gmail.com'}`}
                        className="font-semibold text-[#0B1F3B] hover:text-[#3B8BFF]"
                      >
                        {settings.contactEmail || 'jjutexa@gmail.com'}
                      </a>
                    </div>
                  </div>
                </div>

                {socials.length > 0 && (
                  <div className="mt-6 border-t border-neutral-200 pt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                      Social Media &amp; Community Channels
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {socials.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.label}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3B] shadow-sm transition hover:border-[#3B8BFF] hover:text-[#3B8BFF]"
                          >
                            <Icon className="h-3.5 w-3.5 text-[#3B8BFF]" />
                            {item.label}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-card sm:p-8">
                <h2 className="text-2xl font-extrabold text-[#0B1F3B]">Send a Message</h2>
                <p className="mt-1 text-sm text-[#5B6B7F]">
                  Have a question, event inquiry, or partnership idea? Send us a message below.
                </p>

                {sent ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                    <div className="flex items-center gap-2.5 text-emerald-800">
                      <CheckCircle2 className="h-6 w-6" />
                      <h3 className="text-lg font-bold">Message Received!</h3>
                    </div>
                    <p className="mt-2 text-sm text-emerald-900">
                      Thank you for contacting {settings.abbreviation}. Our executive team will
                      review your message shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-4 rounded-lg bg-[#0B1F3B] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {error && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-semibold text-[#0B1F3B]">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#0B1F3B]">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Partnership, course question, membership..."
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        Message *
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message here..."
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2F74DB]"
                    >
                      <Send className="h-4 w-4" />
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
