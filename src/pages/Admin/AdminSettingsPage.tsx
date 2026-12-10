import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { MediaInputField } from '../../components/common/MediaInputField';
import { PrototypeNoticeBanner } from '../../components/common/PrototypeNoticeBanner';
import { useAppData } from '../../contexts/AppDataContext';
import type { WebsiteSettings } from '../../types';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useAppData();
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleConfirmReset = async () => {
    await resetDemoData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
            Website Settings &amp; Branding
          </h1>
          <p className="text-sm text-[#5B6B7F]">
            Update public organization identity, mission, vision, contacts, and social channels.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </button>
      </div>

      <PrototypeNoticeBanner />

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#0B1F3B]">Association Name *</label>
            <input
              type="text"
              required
              value={form.associationName}
              onChange={(e) => setForm({ ...form, associationName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0B1F3B]">Abbreviation *</label>
            <input
              type="text"
              required
              value={form.abbreviation}
              onChange={(e) => setForm({ ...form, abbreviation: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#0B1F3B]">Official Slogan *</label>
            <input
              type="text"
              required
              value={form.slogan}
              onChange={(e) => setForm({ ...form, slogan: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <MediaInputField
          label="Association Logo"
          value={form.logoUrl}
          onChange={(url) => setForm({ ...form, logoUrl: url })}
        />

        <div className="space-y-4 border-t border-neutral-200 pt-5">
          <h2 className="text-base font-bold text-[#0B1F3B]">Homepage &amp; Identity Text</h2>
          <div>
            <label className="block text-xs font-bold">Hero Badge</label>
            <input
              type="text"
              value={form.heroBadge}
              onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold">Hero Main Heading *</label>
            <input
              type="text"
              required
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold">Hero Supporting Text *</label>
            <textarea
              rows={2}
              required
              value={form.heroSubtext}
              onChange={(e) => setForm({ ...form, heroSubtext: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold">About Overview *</label>
            <textarea
              rows={3}
              required
              value={form.aboutOverview}
              onChange={(e) => setForm({ ...form, aboutOverview: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold">Mission Statement *</label>
            <textarea
              rows={2}
              required
              value={form.mission}
              onChange={(e) => setForm({ ...form, mission: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold">Vision Statement *</label>
              <textarea
                rows={2}
                required
                value={form.vision}
                onChange={(e) => setForm({ ...form, vision: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Vision Status</label>
              <select
                value={form.visionStatus}
                onChange={(e) =>
                  setForm({ ...form, visionStatus: e.target.value as 'draft' | 'approved' })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              >
                <option value="draft">Draft (Pending Approval)</option>
                <option value="approved">Officially Approved</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-neutral-200 pt-5">
          <h2 className="text-base font-bold text-[#0B1F3B]">Contact &amp; Social Media Links</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Official Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                placeholder="jjutexa@gmail.com"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold">Campus Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Telegram URL</label>
              <input
                type="url"
                value={form.socialLinks.telegram}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, telegram: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">YouTube URL</label>
              <input
                type="url"
                value={form.socialLinks.youtube}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, youtube: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">TikTok URL</label>
              <input
                type="url"
                value={form.socialLinks.tiktok}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, tiktok: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">LinkedIn URL</label>
              <input
                type="url"
                value={form.socialLinks.linkedin}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Facebook URL</label>
              <input
                type="url"
                value={form.socialLinks.facebook}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, facebook: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">GitHub URL</label>
              <input
                type="url"
                value={form.socialLinks.github}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, github: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-neutral-200 pt-5">
          <h2 className="text-base font-bold text-[#0B1F3B]">Footer Information</h2>
          <div>
            <label className="block text-xs font-bold">Footer Description</label>
            <textarea
              rows={2}
              value={form.footerDescription}
              onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold">Copyright Text</label>
            <input
              type="text"
              value={form.copyrightText}
              onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#2F74DB]"
          >
            <Save className="h-4 w-4" />
            Save Website Settings
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset All Browser Demo Data?"
        description="This will restore all membership applications, courses, news, events, projects, leadership, gallery uploads (IndexedDB), and settings in this browser back to initial JJUTEXA demonstration records."
        confirmLabel="Yes, Reset Demo Data"
      />
    </div>
  );
};
