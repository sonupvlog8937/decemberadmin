import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor from 'react-simple-wysiwyg';
import { FiBookOpen, FiClock, FiFileText, FiImage } from 'react-icons/fi';
import { deleteImages, postData } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispInputStyle,
} from '../../Components/AdminModalKit';

const stripHtml = (html = '') =>
  String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const AddBlog = () => {
  const [title, setTitle] = useState('');
  const [html, setHtml] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const context = useContext(MyContext);

  const plainText = useMemo(() => stripHtml(html), [html]);
  const wordCount = useMemo(
    () => (plainText ? plainText.split(/\s+/).filter(Boolean).length : 0),
    [plainText]
  );
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleReset = () => {
    setTitle('');
    setHtml('');
    setPreviews([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      context?.alertBox?.('error', 'Please enter blog title');
      return;
    }
    if (!plainText) {
      context?.alertBox?.('error', 'Please write blog content description');
      return;
    }
    if (previews.length === 0) {
      context?.alertBox?.('error', 'Please upload at least one blog cover image');
      return;
    }

    setIsLoading(true);
    try {
      const res = await postData('/api/blog/add', {
        title: cleanTitle,
        description: html,
        images: previews,
      });

      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to publish blog');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Blog published successfully');
      context?.getCat?.();
      handleClose();
      navigate('/blog/list');
    } catch (err) {
      console.error('Create blog error:', err);
      context?.alertBox?.('error', 'Unable to publish blog. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Content Studio"
      badgeIcon={<FiBookOpen size={12} />}
      title="Write New Blog Post"
      subtitle="Craft SEO-friendly articles with live reading time and card preview."
      gradient="linear-gradient(120deg, #0ea5e9 0%, #6366f1 50%, #ec4899 100%)"
      submitLabel="Publish Blog"
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      onReset={handleReset}
      footerInfo={`${wordCount} words • ~${readingMinutes} min read • ${previews.length} cover image${previews.length === 1 ? '' : 's'}`}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(280px, 1fr)',
          gap: 14,
          alignItems: 'start',
        }}
      >
        <div className="ak-card" style={{ '--cc': '#6366f1', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiFileText style={{ color: '#6366f1' }} /> Article Editor
              </h2>
              <p className="ak-card-sub">Title, formatted content, and cover gallery.</p>
            </div>
            <span className="ak-chip sky" style={{ borderRadius: 4 }}>
              <FiClock /> ~{readingMinutes} min read
            </span>
          </div>
          <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <ModalField label="Blog Title" required counter={`${title.trim().length}/120`}>
              <input
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Top 10 Festive Shopping Picks This Season"
                style={crispInputStyle}
              />
            </ModalField>

            <ModalField
              label="Content / Description"
              required
              counter={`${wordCount} words • ${plainText.length} chars`}
            >
              <div style={{ border: '1px solid #cbd5e1', borderRadius: 4, overflow: 'hidden' }}>
                <Editor
                  value={html}
                  onChange={(e) => setHtml(e.target.value)}
                  containerProps={{ style: { resize: 'vertical', border: 'none', minHeight: 220 } }}
                />
              </div>
            </ModalField>

            <ModalField label="Blog Cover Image" required hint="First image is shown as the article thumbnail.">
              <ModalMediaManager
                images={previews}
                onChange={setPreviews}
                uploadUrl="/api/blog/uploadImages"
                deleteImageFn={deleteImages}
                deleteUrlBase="/api/category/deteleImage"
                multiple={true}
                maxImages={6}
                accent="#6366f1"
                label="Upload Cover Image"
                aspectRatio="16 / 10"
                alertBox={context?.alertBox}
              />
            </ModalField>
          </div>
        </div>

        <div className="ak-card" style={{ '--cc': '#ec4899', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiImage style={{ color: '#ec4899' }} /> Live Card Preview
              </h2>
              <p className="ak-card-sub">Storefront blog listing appearance.</p>
            </div>
          </div>
          <div className="ak-card-body">
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 5,
                overflow: 'hidden',
                background: '#fff',
              }}
            >
              <div
                style={{
                  aspectRatio: '16 / 10',
                  background: 'linear-gradient(135deg, #e0f2fe, #ede9fe)',
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                }}
              >
                {previews[0] ? (
                  <img
                    src={previews[0]}
                    alt={title || 'Blog cover'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <FiImage size={34} color="#94a3b8" />
                )}
              </div>
              <div style={{ padding: 13 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 7 }}>
                  <span className="ak-chip" style={{ borderRadius: 4 }}>Blog</span>
                  <span className="ak-chip slate" style={{ borderRadius: 4 }}>
                    <FiClock size={10} /> {readingMinutes} min
                  </span>
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: 14.5, fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>
                  {title.trim() || 'Your engaging blog headline will appear here'}
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>
                  {plainText
                    ? `${plainText.slice(0, 140)}${plainText.length > 140 ? '...' : ''}`
                    : 'Start writing your post to see a live excerpt preview.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalFormShell>
  );
};

export default AddBlog;
