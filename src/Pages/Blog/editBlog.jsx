import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import Editor from 'react-simple-wysiwyg';
import { FiClock, FiEdit3, FiFileText, FiImage } from 'react-icons/fi';
import { deleteImages, editData, fetchDataFromApi } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispInputStyle,
} from '../../Components/AdminModalKit';

const stripHtml = (html = '') =>
  String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const EditBlog = () => {
  const [title, setTitle] = useState('');
  const [html, setHtml] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const navigate = useNavigate();
  const context = useContext(MyContext);
  const blogId = context?.isOpenFullScreenPanel?.id;

  useEffect(() => {
    if (!blogId) {
      setIsFetching(false);
      return;
    }
    let cancelled = false;
    setIsFetching(true);

    fetchDataFromApi(`/api/blog/${blogId}`)
      .then((res) => {
        if (cancelled) return;
        const blog = res?.blog;
        if (blog) {
          setTitle(blog.title || '');
          setHtml(blog.description || '');
          setPreviews(Array.isArray(blog.images) ? blog.images : []);
        } else {
          context?.alertBox?.('error', 'Failed to load blog post');
        }
      })
      .catch(() => {
        if (!cancelled) context?.alertBox?.('error', 'Failed to load blog post');
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [blogId]);

  const plainText = useMemo(() => stripHtml(html), [html]);
  const wordCount = useMemo(
    () => (plainText ? plainText.split(/\s+/).filter(Boolean).length : 0),
    [plainText]
  );
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      context?.alertBox?.('error', 'Please enter blog title');
      return;
    }
    if (!plainText) {
      context?.alertBox?.('error', 'Please enter blog description');
      return;
    }
    if (previews.length === 0) {
      context?.alertBox?.('error', 'Please upload at least one blog cover image');
      return;
    }

    setIsLoading(true);
    try {
      const res = await editData(`/api/blog/${blogId}`, {
        title: cleanTitle,
        description: html,
        images: previews,
      });

      if (res?.error === true || res?.data?.error === true) {
        context?.alertBox?.('error', res?.data?.message || res?.message || 'Failed to update blog');
        return;
      }

      context?.alertBox?.('success', res?.data?.message || 'Blog updated successfully');
      context?.getCat?.();
      handleClose();
      navigate('/blog/list');
    } catch (err) {
      console.error('Update blog error:', err);
      context?.alertBox?.('error', 'Unable to update blog. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Edit Article"
      badgeIcon={<FiEdit3 size={12} />}
      title="Edit Blog Post"
      subtitle="Update title, rich text content, or swap cover artwork."
      gradient="linear-gradient(120deg, #7c3aed 0%, #4f46e5 52%, #0ea5e9 100%)"
      submitLabel="Save Changes"
      isLoading={isLoading || isFetching}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      footerInfo={`${wordCount} words • ~${readingMinutes} min read • ${previews.length} cover image${previews.length === 1 ? '' : 's'}`}
    >
      {isFetching ? (
        <div
          className="ak-card"
          style={{
            borderRadius: 6,
            padding: 48,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <CircularProgress size={30} style={{ color: '#4f46e5' }} />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b' }}>
            Loading blog post...
          </span>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.55fr) minmax(280px, 1fr)',
            gap: 14,
            alignItems: 'start',
          }}
        >
          <div className="ak-card" style={{ '--cc': '#7c3aed', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiFileText style={{ color: '#7c3aed' }} /> Article Editor
                </h2>
                <p className="ak-card-sub">Edit content and images below.</p>
              </div>
              <span className="ak-chip" style={{ borderRadius: 4 }}>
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
                  placeholder="Enter blog title"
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

              <ModalField label="Blog Cover Image" required>
                <ModalMediaManager
                  images={previews}
                  onChange={setPreviews}
                  uploadUrl="/api/blog/uploadImages"
                  deleteImageFn={deleteImages}
                  deleteUrlBase="/api/category/deteleImage"
                  multiple={true}
                  maxImages={6}
                  accent="#7c3aed"
                  label="Upload Cover Image"
                  aspectRatio="16 / 10"
                  alertBox={context?.alertBox}
                />
              </ModalField>
            </div>
          </div>

          <div className="ak-card" style={{ '--cc': '#0ea5e9', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiImage style={{ color: '#0ea5e9' }} /> Live Card Preview
                </h2>
                <p className="ak-card-sub">Updated blog preview.</p>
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
                    background: 'linear-gradient(135deg, #ede9fe, #e0f2fe)',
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
                    {title.trim() || 'Blog Title'}
                  </h3>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>
                    {plainText
                      ? `${plainText.slice(0, 140)}${plainText.length > 140 ? '...' : ''}`
                      : 'Blog excerpt appears here.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalFormShell>
  );
};

export default EditBlog;
